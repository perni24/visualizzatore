package main

import (
	"archive/zip"
	"io/fs"
	"os"
	"path"
	"path/filepath"
	"slices"
	"strings"
)

var pageTypes = map[string]string{
	".webp": "image/webp",
	".jpg":  "image/jpeg",
	".jpeg": "image/jpeg",
	".png":  "image/png",
	".gif":  "image/gif",
}

func listPages(mangaDir, manga, chapter string) ([]string, error) {
	file, archive, err := openCBZ(mangaDir, manga, chapter)
	if err != nil {
		return nil, err
	}
	defer file.Close()

	pages := []string{}
	for _, entry := range archive.File {
		if pageType(entry.Name) != "" {
			pages = append(pages, entry.Name)
		}
	}
	// Dentro lo ZIP i file possono essere in qualunque ordine.
	slices.Sort(pages)
	return pages, nil
}

func readPage(mangaDir, manga, chapter, page string) ([]byte, error) {
	if pageType(page) == "" {
		return nil, fs.ErrNotExist
	}

	file, archive, err := openCBZ(mangaDir, manga, chapter)
	if err != nil {
		return nil, err
	}
	defer file.Close()

	return fs.ReadFile(archive, page)
}

// Chi chiama deve chiudere il file, ma solo dopo aver finito di usare il
// zip.Reader: legge le pagine da lì.
func openCBZ(mangaDir, manga, chapter string) (*os.File, *zip.Reader, error) {
	root, err := os.OpenRoot(mangaDir)
	if err != nil {
		return nil, nil, err
	}
	defer root.Close()

	file, err := root.Open(filepath.Join(manga, chapter))
	if err != nil {
		return nil, nil, err
	}

	info, err := file.Stat()
	if err != nil {
		file.Close()
		return nil, nil, err
	}

	archive, err := zip.NewReader(file, info.Size())
	if err != nil {
		file.Close()
		return nil, nil, err
	}
	return file, archive, nil
}

func pageType(name string) string {
	return pageTypes[strings.ToLower(path.Ext(name))]
}
