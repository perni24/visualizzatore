package main

import (
	"io/fs"
	"os"
	"path/filepath"
	"strings"
)

func listManga(mangaDir string) ([]string, error) {
	entries, err := os.ReadDir(mangaDir)
	if err != nil {
		return nil, err
	}

	// Non "var names []string": senza manga il JSON sarebbe null invece di [].
	names := []string{}
	for _, entry := range entries {
		if entry.IsDir() {
			names = append(names, entry.Name())
		}
	}
	return names, nil
}

func listChapters(mangaDir, manga string) ([]string, error) {
	// Il nome arriva dal browser: os.Root impedisce che "../" esca da mangaDir.
	root, err := os.OpenRoot(mangaDir)
	if err != nil {
		return nil, err
	}
	defer root.Close()

	entries, err := fs.ReadDir(root.FS(), manga)
	if err != nil {
		return nil, err
	}

	files := []string{}
	for _, entry := range entries {
		if !entry.IsDir() && strings.EqualFold(filepath.Ext(entry.Name()), ".cbz") {
			files = append(files, entry.Name())
		}
	}
	return files, nil
}
