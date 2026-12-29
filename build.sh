#!/bin/sh
# Controlla il codice e prepara in dist/ ciò che serve per l'immagine Docker.

set -eu

cd "$(dirname "$0")"

unformatted=$(gofmt -l .)
if [ -n "$unformatted" ]; then
	echo "File non formattati con gofmt:" >&2
	echo "$unformatted" >&2
	exit 1
fi
go vet ./...

mkdir -p dist

# CGO_ENABLED=0: programma statico, non dipende dalle librerie di alpine.
# GOAMD64=v1: il Celeron N3050 del NAS non ha le istruzioni AVX dei livelli
# più alti.
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 GOAMD64=v1 \
	go build -trimpath -ldflags="-s -w" -o dist/visualizzatore .

cp Dockerfile dist/

echo "Pronto in dist/: visualizzatore e Dockerfile."
