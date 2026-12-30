package main

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"regexp"
	"slices"
	"strings"
)

// Il nome diventerà quello del file dei segnalibri: senza "/" e "." non può
// uscire dalla sua cartella. Non allargare i caratteri senza tenerne conto.
var validReader = regexp.MustCompile(`^[a-z0-9_-]{1,32}$`)

func readReaders() ([]string, error) {
	value := os.Getenv("READERS")
	if value == "" {
		return nil, errors.New("la variabile d'ambiente READERS non è impostata, per esempio READERS=anna,marco")
	}

	var readers []string
	for _, part := range strings.Split(value, ",") {
		name := strings.TrimSpace(part)
		if !validReader.MatchString(name) {
			return nil, fmt.Errorf("READERS: nome non valido %q (ammessi a-z, 0-9, - e _, da 1 a 32 caratteri)", name)
		}
		if slices.Contains(readers, name) {
			return nil, fmt.Errorf("READERS: nome ripetuto %q", name)
		}
		readers = append(readers, name)
	}
	return readers, nil
}

func handleReaderList(readers []string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		sendJSON(w, readers)
	}
}
