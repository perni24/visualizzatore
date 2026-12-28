# visualizzatore

Web app per leggere dal browser i manga salvati su un NAS.

## Avvio in locale

Serve Go, nella versione indicata in `go.mod` o successiva. La variabile `MANGA_DIR` indica la cartella dei manga.

Windows (PowerShell):

```powershell
$env:MANGA_DIR = "C:\percorso\manga"; go run .
```

Debian:

```bash
MANGA_DIR=/percorso/manga go run .
```

Poi si apre <http://localhost:8081>.
