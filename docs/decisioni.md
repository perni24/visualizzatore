# Decisioni

Per ogni decisione: la scelta, il motivo e le alternative scartate.

## Prima versione

- **Solo manga**: elenco dei manga, elenco dei capitoli, lettura. Motivo: le light novel richiedono un lettore diverso e una libreria per il Markdown.
- **Rimandati**: light novel e segnalibro.

## Contenuti

- **Manga**: file **CBZ** (uno ZIP con dentro le immagini), **uno per capitolo**. Motivo: pochi file da gestire e formato letto anche da altri programmi. Scartate le cartelle di immagini WebP sciolte: codice più semplice, ma centinaia di file per volume.
- **Cartelle dei manga**: una cartella per manga, con il nome del manga, che contiene direttamente i CBZ dei capitoli, senza cartelle per i volumi.
- **Nomi dei CBZ**: `001 - Noragami - Capitolo 001 (Vol. 01).cbz`, cioè numero progressivo, manga, capitolo (anche `106.2`) e volume. È lo schema dei manga già scaricati.
- **Ordine dei capitoli e delle pagine**: **alfabetico**. Motivo: i nomi hanno gli zeri iniziali, quindi è già l'ordine giusto. Scartato un ordinamento che riconosca i numeri: codice in più che oggi non serve. Limite: un file senza zeri iniziali finirebbe nel posto sbagliato.
- **Percorso dei manga**: variabile d'ambiente **`MANGA_DIR`**, obbligatoria; se manca o non è una cartella, il programma si ferma con un messaggio. Motivo: è il modo abituale con Docker, e un valore predefinito farebbe sembrare vuota una libreria configurata male. Scartati l'opzione all'avvio (obbliga a modificare il comando nel compose) e il percorso fisso (scomodo sul PC).
- **Lettura della libreria**: le cartelle si leggono **a ogni richiesta**, senza database. Motivo: le novità si vedono ricaricando la pagina e non c'è nulla da tenere allineato. Scartata la lettura all'avvio tenuta in memoria: risposte un po' più rapide, ma le novità non si vedono finché il programma non rilegge le cartelle.
- **Apertura dei CBZ**: la fa il **NAS**, che estrae e invia solo la pagina richiesta, senza scrivere su disco. Motivo: la lettura parte subito, anche fuori casa. Scartata l'apertura nel browser: NAS ancora più scarico, ma bisogna scaricare tutto il capitolo prima di leggere e serve codice JavaScript per gli ZIP.
- **Immagini nei CBZ**: **WebP, JPEG, PNG e GIF**, inviate senza convertirle; gli altri file nel CBZ (per esempio `ComicInfo.xml`) non sono pagine e si ignorano. Motivo: i browser le mostrano tutte. Il GIF serve perché alcune pagine sono animate (My Dress-Up Darling, capitolo 87, pagina 19). Scartato il solo WebP: molti CBZ scaricati non si leggerebbero.
- **Light novel**: testi in formato **Markdown** (`.md`). Il NAS invia il file; lo trasforma in pagina il dispositivo.

## Aspetto

- **Elenco dei manga**: **solo titoli**, uno per riga. Motivo: basta l'elenco dei nomi, senza aprire i CBZ. Rimandata la griglia di copertine: più bella, ma richiede prima la lettura dei CBZ.
- **Elenco dei capitoli**: uno per riga, con titoli come **"Capitolo 1 (Vol. 1)"**, ricavati dal browser dal nome del file; se il nome non segue lo schema si mostra intero. Motivo: il nome intero ripete il titolo del manga su ogni riga. Scartati il nome intero (lungo sul telefono), la divisione per volume (più codice, si può aggiungere dopo) e la griglia compatta (riquadri piccoli da toccare).
- **Tema**: chiaro o scuro; all'inizio segue il dispositivo, poi un **pulsante** (sole per passare al chiaro, luna per passare allo scuro) lo cambia e la scelta resta salvata **nel browser** (`localStorage`). Motivo: il tema dipende dal dispositivo su cui si legge e il NAS non deve salvare nulla. Scartati un terzo stato "automatico" (più clic e più codice) e la scelta non ricordata (da rifare a ogni caricamento).
- **Stesse pagine** per telefono e computer, che si adattano alla larghezza.
- **Navigazione**: una **pagina HTML separata** per ogni schermata, collegate da normali link. Motivo: Indietro, ricarica e segnalibri li gestisce il browser. Scartata la pagina unica aggiornata da JavaScript: passaggi un po' più fluidi, ma quelle funzioni andrebbero programmate.

## Tecnologia

- **Nome**: `visualizzatore`; modulo Go `github.com/perni24/visualizzatore`. Motivo: è già il nome del repository e vale anche per le light novel. Scartato `omv_manga`: troppo stretto quando arriveranno.
- **Backend**: **Go**.
- **Struttura del codice**: **piatta**, un solo package nella cartella principale; pagina web in `static/`, inclusa nel programma con `go:embed`. Motivo: il programma è piccolo e si può dividere più avanti. Scartati più package in `internal/`: confini più netti, ma più regole da gestire subito.
- **Frontend**: HTML, CSS e JavaScript **vanilla**, senza framework.
- **Dati per la pagina**: il NAS invia **JSON** sotto `/api/` e il JavaScript costruisce la pagina. Motivo: il NAS invia, il dispositivo impagina. Scartato l'HTML composto dal NAS: meno JavaScript, ma dati e aspetto mescolati.
- **Indirizzi delle pagine**: per **nome**, sotto `/api/manga/<manga>/chapters/<file CBZ>/pages`. Motivo: stesso schema di manga e capitoli, e il NAS trova l'immagine direttamente nello ZIP. Scartato il numero di pagina: indirizzi più corti, ma a ogni immagine il NAS dovrebbe rifare elenco e ordine.
- **Distribuzione**: container Docker sul NAS OMV.
- **Porta**: `8081`. Motivo: la `8080` del NAS è già usata da `omv_photo`. Scartata la `8090`: nessun vantaggio, meno facile da ricordare.
- **Progetto separato** da `omv_photo`: repository, container e porta propri, così un problema in uno non tocca l'altro.

## NAS

- Processore Intel Celeron N3050 (2 core, 1,6 GHz, a basso consumo), architettura `amd64`, senza istruzioni AVX: si compila con il livello predefinito di Go (`GOAMD64=v1`), senza alzarlo.
- 8 GB di RAM.
- OpenMediaVault, con i container gestiti dal plugin **openmediavault-compose**.

## Requisiti di sicurezza

- I dati inviati dal client **non sono fidati**: nessuna richiesta deve poter leggere file fuori dalla cartella della libreria, qualunque percorso invii il client.
