package main

import (
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net/http"
	"os"
)

const address = ":8081"

//go:embed static
var embeddedFiles embed.FS

func main() {
	mangaDir, err := readFolder("MANGA_DIR")
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("Cartella dei manga: %s", mangaDir)

	dataDir, err := readFolder("DATA_DIR")
	if err != nil {
		log.Fatal(err)
	}
	store, err := openBookmarkStore(dataDir)
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("Cartella dei segnalibri: %s", dataDir)

	readers, err := readReaders()
	if err != nil {
		log.Fatal(err)
	}

	pageFiles, err := fs.Sub(embeddedFiles, "static")
	if err != nil {
		log.Fatal(err)
	}

	http.Handle("GET /", http.FileServerFS(pageFiles))
	http.HandleFunc("GET /api/readers", handleReaderList(readers))
	http.HandleFunc("GET /api/readers/{reader}/bookmarks", handleBookmarks(readers, store))
	http.HandleFunc("PUT /api/readers/{reader}/bookmarks/{manga}", handleSaveBookmark(mangaDir, readers, store))
	http.HandleFunc("GET /api/manga", handleMangaList(mangaDir))
	http.HandleFunc("GET /api/manga/{manga}/chapters", handleChapterList(mangaDir))
	http.HandleFunc("GET /api/manga/{manga}/chapters/{chapter}/pages", handlePageList(mangaDir))
	http.HandleFunc("GET /api/manga/{manga}/chapters/{chapter}/pages/{page}", handlePage(mangaDir))

	log.Printf("In ascolto su http://localhost%s", address)
	log.Fatal(http.ListenAndServe(address, nil))
}

func readFolder(variable string) (string, error) {
	dir := os.Getenv(variable)
	if dir == "" {
		return "", fmt.Errorf("la variabile d'ambiente %s non è impostata", variable)
	}

	info, err := os.Stat(dir)
	if err != nil {
		return "", fmt.Errorf("%s non è leggibile: %w", variable, err)
	}
	if !info.IsDir() {
		return "", fmt.Errorf("%s non è una cartella: %s", variable, dir)
	}
	return dir, nil
}

func handleMangaList(mangaDir string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		names, err := listManga(mangaDir)
		if err != nil {
			log.Printf("Lettura dell'elenco dei manga: %v", err)
			http.Error(w, "Impossibile leggere l'elenco dei manga", http.StatusInternalServerError)
			return
		}

		sendJSON(w, names)
	}
}

func handleChapterList(mangaDir string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		files, err := listChapters(mangaDir, r.PathValue("manga"))
		if errors.Is(err, fs.ErrNotExist) || errors.Is(err, fs.ErrInvalid) {
			http.Error(w, "Manga non trovato", http.StatusNotFound)
			return
		}
		if err != nil {
			log.Printf("Lettura dell'elenco dei capitoli: %v", err)
			http.Error(w, "Impossibile leggere l'elenco dei capitoli", http.StatusInternalServerError)
			return
		}

		sendJSON(w, files)
	}
}

func handlePageList(mangaDir string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		pages, err := listPages(mangaDir, r.PathValue("manga"), r.PathValue("chapter"))
		if errors.Is(err, fs.ErrNotExist) {
			http.Error(w, "Capitolo non trovato", http.StatusNotFound)
			return
		}
		if err != nil {
			log.Printf("Lettura delle pagine del capitolo: %v", err)
			http.Error(w, "Impossibile leggere il capitolo", http.StatusInternalServerError)
			return
		}

		sendJSON(w, pages)
	}
}

func handlePage(mangaDir string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		page := r.PathValue("page")
		data, err := readPage(mangaDir, r.PathValue("manga"), r.PathValue("chapter"), page)
		if errors.Is(err, fs.ErrNotExist) {
			http.Error(w, "Pagina non trovata", http.StatusNotFound)
			return
		}
		if err != nil {
			log.Printf("Lettura della pagina: %v", err)
			http.Error(w, "Impossibile leggere la pagina", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", pageType(page))
		w.Write(data)
	}
}

func sendJSON(w http.ResponseWriter, data any) {
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("Invio della risposta JSON: %v", err)
	}
}
