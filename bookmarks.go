package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"sync"
)

const maxBookmarkBytes = 4096

type bookmark struct {
	Chapter string `json:"chapter"`
	Page    string `json:"page"`
}

type bookmarkStore struct {
	dir string
	// Senza, due salvataggi insieme leggerebbero lo stesso file e il secondo
	// cancellerebbe le modifiche del primo.
	mutex sync.Mutex
}

func openBookmarkStore(dir string) (*bookmarkStore, error) {
	// I permessi sbagliati si scoprono all'avvio, non al primo segnalibro perso.
	probe, err := os.CreateTemp(dir, "prova-*")
	if err != nil {
		return nil, fmt.Errorf("nella cartella dei segnalibri non si può scrivere: %w", err)
	}
	probe.Close()
	if err := os.Remove(probe.Name()); err != nil {
		return nil, err
	}
	return &bookmarkStore{dir: dir}, nil
}

func (store *bookmarkStore) load(reader string) (map[string]bookmark, error) {
	store.mutex.Lock()
	defer store.mutex.Unlock()
	return store.read(reader)
}

func (store *bookmarkStore) save(reader, manga string, mark bookmark) error {
	store.mutex.Lock()
	defer store.mutex.Unlock()

	bookmarks, err := store.read(reader)
	if err != nil {
		return err
	}
	bookmarks[manga] = mark

	data, err := json.MarshalIndent(bookmarks, "", "  ")
	if err != nil {
		return err
	}
	return replaceFile(store.path(reader), data)
}

// Chi chiama deve già avere il mutex: chiederlo anche qui bloccherebbe save per sempre.
func (store *bookmarkStore) read(reader string) (map[string]bookmark, error) {
	bookmarks := map[string]bookmark{}
	data, err := os.ReadFile(store.path(reader))
	if errors.Is(err, fs.ErrNotExist) {
		return bookmarks, nil
	}
	if err != nil {
		return nil, err
	}
	if err := json.Unmarshal(data, &bookmarks); err != nil {
		return nil, fmt.Errorf("%s: %w", store.path(reader), err)
	}
	return bookmarks, nil
}

func (store *bookmarkStore) path(reader string) string {
	return filepath.Join(store.dir, reader+".json")
}

// Scrive accanto e poi rinomina: se il NAS si spegne a metà, resta intero il
// file vecchio.
func replaceFile(path string, data []byte) error {
	temporary := path + ".tmp"
	file, err := os.Create(temporary)
	if err != nil {
		return err
	}
	defer file.Close()

	if _, err := file.Write(data); err != nil {
		return err
	}
	// Prima di rinominare: altrimenti dopo un blackout il file nuovo può essere vuoto.
	if err := file.Sync(); err != nil {
		return err
	}
	if err := file.Close(); err != nil {
		return err
	}
	return os.Rename(temporary, path)
}

func handleBookmarks(readers []string, store *bookmarkStore) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		reader := r.PathValue("reader")
		if !slices.Contains(readers, reader) {
			http.Error(w, "Lettore non trovato", http.StatusNotFound)
			return
		}

		bookmarks, err := store.load(reader)
		if err != nil {
			log.Printf("Lettura dei segnalibri: %v", err)
			http.Error(w, "Impossibile leggere i segnalibri", http.StatusInternalServerError)
			return
		}
		sendJSON(w, bookmarks)
	}
}

func handleSaveBookmark(mangaDir string, readers []string, store *bookmarkStore) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		reader, manga := r.PathValue("reader"), r.PathValue("manga")
		if !slices.Contains(readers, reader) {
			http.Error(w, "Lettore non trovato", http.StatusNotFound)
			return
		}

		var mark bookmark
		body := http.MaxBytesReader(w, r.Body, maxBookmarkBytes)
		if err := json.NewDecoder(body).Decode(&mark); err != nil {
			http.Error(w, "Segnalibro non valido", http.StatusBadRequest)
			return
		}

		exists, err := pageExists(mangaDir, manga, mark)
		if err != nil {
			log.Printf("Controllo del segnalibro: %v", err)
			http.Error(w, "Impossibile controllare il segnalibro", http.StatusInternalServerError)
			return
		}
		if !exists {
			http.Error(w, "Pagina non trovata", http.StatusNotFound)
			return
		}

		if err := store.save(reader, manga, mark); err != nil {
			log.Printf("Salvataggio del segnalibro: %v", err)
			http.Error(w, "Impossibile salvare il segnalibro", http.StatusInternalServerError)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}
}

// Si cerca negli elenchi e non si apre direttamente il percorso ricevuto:
// "Noragami" e "./Noragami" sono la stessa cartella ma due voci diverse nel file.
func pageExists(mangaDir, manga string, mark bookmark) (bool, error) {
	names, err := listManga(mangaDir)
	if err != nil || !slices.Contains(names, manga) {
		return false, err
	}
	chapters, err := listChapters(mangaDir, manga)
	if err != nil || !slices.Contains(chapters, mark.Chapter) {
		return false, err
	}
	pages, err := listPages(mangaDir, manga, mark.Chapter)
	return slices.Contains(pages, mark.Page), err
}
