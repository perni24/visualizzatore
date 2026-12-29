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

## Pubblicazione

`./build.sh` controlla il codice e lo compila per il NAS in `dist/`; su Windows si avvia da Git Bash.

Per pubblicare una versione si manda su GitHub un tag, dopo aver fatto commit e push del codice:

```bash
git tag v0.0.1
git push origin v0.0.1
```

L'esito si vede nella scheda **Actions** del repository. Un tag pubblicato non si sposta: se è sbagliato, se ne fa uno nuovo.

## Installazione sul NAS

1. Incollare `docker-compose.yml` nel plugin compose di OMV (Services → Compose → Files).
2. Sostituire i valori segnati con `ESEMPIO`: solo in OMV, non nel file del repository.
3. **Pull**, poi **Up**. L'app è su `http://<indirizzo del NAS>:8081`.

Per aggiornare si cambia la versione in `image`, poi **Pull** e **Up**.
