# Decisioni

Per ogni decisione: la scelta, il motivo e le alternative scartate.

## Prima versione

- **Solo manga**: elenco dei manga, elenco dei capitoli, lettura. Motivo: le light novel richiedono un lettore diverso e una libreria per il Markdown.
- **Rimandate**: le light novel.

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
- **Elenco dei capitoli**: **raggruppati per volume**, in gruppi che si aprono e si chiudono; i volumi con più di **15** capitoli si dividono in gruppi di 15. All'inizio è aperto il gruppo del segnalibro, altrimenti il primo. Motivo: con più di 100 capitoli l'elenco intero è troppo lungo. Scartati i soli gruppi di 15 (non seguono i volumi), le pagine con le frecce e "mostra altri" (troppi tocchi per i capitoli lontani).
- **Titoli dei capitoli**: "Capitolo 1" dentro il volume e **"Capitolo 1 (Vol. 1)"** altrove, ricavati dal browser dal nome del file; se il nome non segue lo schema si mostra intero. Motivo: il nome intero ripete il titolo del manga ed è lungo sul telefono.
- **Tema**: chiaro o scuro; all'inizio segue il dispositivo, poi un **pulsante** (sole per passare al chiaro, luna per passare allo scuro) lo cambia e la scelta resta salvata **nel browser** (`localStorage`). Motivo: il tema dipende dal dispositivo su cui si legge e il NAS non deve salvare nulla. Scartati un terzo stato "automatico" (più clic e più codice) e la scelta non ricordata (da rifare a ogni caricamento).
- **Stesse pagine** per telefono e computer, che si adattano alla larghezza.
- **Navigazione**: una **pagina HTML separata** per ogni schermata, collegate da normali link. Motivo: Indietro, ricarica e segnalibri li gestisce il browser. Scartata la pagina unica aggiornata da JavaScript: passaggi un po' più fluidi, ma quelle funzioni andrebbero programmate.

## Lettore dei manga

- **Modalità**: **pagina singola** e **scorrimento verticale**, a scelta di chi legge. Scartata la pagina doppia: sul telefono le pagine sarebbero troppo piccole.
- **Direzione a pagina singola**: **avanti a destra**, come un libro italiano. Motivo: è il gesto più naturale per chi usa l'app. Scartato avanti a sinistra, come nel manga di carta. Le vignette restano come sono disegnate, da destra a sinistra.
- **Cambio di pagina**: a pagina singola si tocca o si fa clic su un lato dello schermo (destra avanti, sinistra indietro) oppure si usano le frecce della tastiera, con lo stesso verso; nello scorrimento verticale si scorre e basta.
- **Barra in alto**: **sempre visibile**, con link ai capitoli, titolo e tema. Motivo: i comandi sono sempre a portata di mano. Scartata la barra che scorre via: più spazio per le pagine, ma per usarla bisogna tornare in cima.
- **Caricamento nello scorrimento verticale**: **man mano che si scorre** (`loading="lazy"`), quante pagine in anticipo lo decide il browser. Motivo: meno dati e meno lavoro per il NAS. Scartato tutto il capitolo subito: nessuna attesa dopo l'apertura, ma si scarica anche ciò che non si legge.
- **Scelta della modalità**: un **pulsante nella barra**, con l'icona della modalità a cui si passa. La scelta resta salvata **nel browser** e vale per tutti i manga; all'inizio c'è lo scorrimento. Motivo: ogni dispositivo può avere la sua, come per il tema. Scartati la scelta manga per manga (da rifare per ognuno) e la scelta non ricordata.
- **Dimensione a pagina singola**: la pagina **sta tutta nello schermo**. Motivo: si legge senza scorrere. Scartata la larghezza piena: testi più grandi, ma sul computer si dovrebbe scorrere ogni pagina.
- **Pagine in anticipo a pagina singola**: **2**. Motivo: la pagina dopo è di solito già pronta, con pochi dati sprecati. Scartate 1 (possibili attese) e 3 (più dati).
- **Numero di pagina**: a pagina singola, nella barra, come "3 / 65". Motivo: si vede quanto manca alla fine.
- **Cambio di capitolo**: due pulsanti **dopo l'ultima pagina**, successivo in evidenza e precedente sotto; a pagina singola stanno in una schermata finale, e una uguale c'è **prima della prima pagina**, con il precedente in evidenza. Motivo: compaiono quando servono e un tocco di troppo non cambia capitolo. Scartate le frecce nella barra: sempre raggiungibili, ma sul telefono la barra è già piena.
- **Ordine di sviluppo**: prima lo scorrimento verticale, poi la pagina singola. Motivo: è il più semplice, perché scorrere lo sa già fare il browser.

## Lettori e segnalibro

- **Chi legge**: si **sceglie il nome da un elenco, senza password**; il browser lo ricorda (`localStorage`) e si può cambiare. Motivo: l'app è per la famiglia e basta distinguere i segnalibri. Scartati nome e password (molto più codice e password da custodire) e nessun nome (un computer condiviso mescola i segnalibri). Limite: chiunque può scegliere il nome di un altro.
- **Elenco dei nomi**: variabile d'ambiente **`READERS`**, obbligatoria, con le regole di `omv_photo`: `a-z`, `0-9`, `-` e `_`, da 1 a 32 caratteri; un nome non valido o ripetuto ferma l'avvio. Motivo: il nome diventa quello di un file, e un errore di battitura si scopre subito.
- **Segnalibro**: per ogni manga l'ultimo capitolo e la pagina, salvati **sul NAS**. Motivo: si inizia su un dispositivo e si continua su un altro. Scartato il browser: vale solo su quel dispositivo.
- **"Continua"**: un pulsante in cima all'**elenco dei capitoli**, con capitolo e pagina. Motivo: è il più semplice. Scartato nell'elenco dei manga: un tocco in meno, ma l'elenco diventa più pieno.
- **Formato**: **un file JSON per lettore**, letto e scritto in un solo punto del codice. Motivo: pochi dati, nessuna libreria. Scartato SQLite: utile per cronologia e statistiche, che oggi non servono; il passaggio resta possibile.
- **Cartella dei segnalibri**: **separata da quella dei manga**. Motivo: l'app deve scriverci, mentre i manga si leggono soltanto. La indica la variabile d'ambiente **`DATA_DIR`**, obbligatoria. Scartata la variabile facoltativa: un errore nel compose si noterebbe solo quando il segnalibro non c'è.
- **Quando si salva**: dopo **3 secondi** sulla stessa pagina e quando si esce, se il capitolo è rimasto aperto abbastanza da salvare almeno una volta. Motivo: sfogliando veloce il NAS riceve una sola richiesta, e un capitolo aperto per sbaglio non sposta il segnalibro. Scartati il salvataggio a ogni pagina (troppe scritture) e solo all'uscita (se il browser si chiude di colpo il punto si perde).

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

## Container e rilascio

Come in `omv_photo`, per avere un solo modo di pubblicare.

- **L'immagine la costruisce GitHub Actions**, a ogni tag di versione, e la pubblica su `ghcr.io/perni24/visualizzatore`. Motivo: il NAS non compila nulla. Scartata la costruzione sul NAS: lenta su quel processore.
- **Solo numeri di versione, mai `latest`**. Motivo: si vede quale versione gira e si torna indietro rimettendo la precedente.
- **Solo le azioni ufficiali di GitHub** (`checkout` e `setup-go`), il resto sono comandi `docker`. Motivo: meno codice altrui con il permesso di pubblicare.
- **Base `alpine:3`**. Motivo: piccola, aggiornata a ogni rilascio e con una shell per guardare dentro il container.
- **Compilazione in `build.sh`**, fuori dal Dockerfile. Motivo: gli stessi controlli e lo stesso comando sul PC e su GitHub, senza bisogno di Docker sul PC.
- **Nel compose del repository solo dati di esempio**: percorsi, dischi e utenti veri si scrivono in OMV. Motivo: i dati del NAS non devono finire su GitHub.

## NAS

- Processore Intel Celeron N3050 (2 core, 1,6 GHz, a basso consumo), architettura `amd64`, senza istruzioni AVX: si compila con il livello predefinito di Go (`GOAMD64=v1`), senza alzarlo.
- 8 GB di RAM.
- OpenMediaVault, con i container gestiti dal plugin **openmediavault-compose**.

## Requisiti di sicurezza

- I dati inviati dal client **non sono fidati**: nessuna richiesta deve poter leggere file fuori dalla cartella della libreria, qualunque percorso invii il client.
