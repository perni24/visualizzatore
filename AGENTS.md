# AGENTS.md — visualizzatore di manga e light novel

Istruzioni per gli agenti (e le persone) che lavorano su questo progetto.

Le **decisioni prese** (da rispettare) sono in [docs/decisioni.md](docs/decisioni.md), da leggere prima di proporre o scrivere codice. I **punti in sospeso** (da non decidere da soli) sono [in fondo a questo file](#punti-in-sospeso).

## Modo di lavorare

Oltre a creare l'app, l'obiettivo è **imparare**: chi sviluppa con l'utente deve aiutarlo a capire il codice, non solo consegnarlo.

1. **Piccoli passi.** Ogni passo è una modifica piccola e autocontenuta: pochi file, un concetto alla volta. Non si accorpano più passi e non si anticipano quelli successivi.
2. **Spiegare.** Per ogni passo si spiega cosa fa il codice, perché è scritto così e quali concetti usa (Go, web, Docker).
3. **Fermarsi.** Dopo ogni passo ci si ferma e l'utente controlla il codice. **Non si passa al passo successivo finché l'utente non dice esplicitamente che il codice gli è chiaro.** Se qualcosa non è chiaro, lo si spiega meglio o lo si semplifica prima di aggiungere altro.
4. **Nessuna scelta non concordata.** Se un passo richiede una decisione tecnica non presente tra le [decisioni prese](docs/decisioni.md), la si propone all'utente con le opzioni e si aspetta la sua risposta. I punti già noti sono elencati in [Punti in sospeso](#punti-in-sospeso).

L'utente lavora su più computer (Windows e Debian): ogni decisione va scritta in `docs/decisioni.md`, non solo nella memoria dell'agente.

## Obiettivo

Web app in Docker su un NAS OpenMediaVault, per **leggere dal browser i manga e le light novel già scaricati sul NAS**.

Principi:

- **NAS leggero**: il NAS si occupa solo di **inviare immagini e testo** (per i manga, estraendo la pagina dal CBZ). Tutto il resto (impaginazione, zoom, scorrimento, conversione del Markdown) lo fa il dispositivo che si collega.
- **Semplicità**: si parte da un'app molto semplice, senza funzioni in più.

## Convenzioni

Le stesse di `omv_photo`.

- **Commenti** in italiano, solo per spiegare un **perché** che non si capisce leggendo il codice: un caso particolare, un ordine da rispettare, una scelta che sembra sbagliata ma non lo è. Regola: se togliendolo non si rischia un errore, il commento non serve. **Cosa fa** il codice lo dicono nomi chiari e funzioni corte.
- **Ogni informazione in un posto solo**, senza ripeterla altrove:
  - `README.md`: cos'è il progetto, come si avvia e come si pubblica;
  - `docs/funzionamento.md`: come funziona l'insieme, per argomento e non per file di codice. Si aggiorna, nello stesso passo, quando cambia il funzionamento;
  - `docs/decisioni.md`: per ogni decisione la scelta, il motivo e le alternative scartate, in poche righe;
  - `AGENTS.md`: come si lavora, convenzioni e punti in sospeso.
- **Spiegazioni per imparare** (concetti di Go, JavaScript, Docker): in chat a ogni passo, non nei commenti né in `docs/`.
- **Nomi** di variabili, funzioni e tipi in inglese.
- **Interfaccia** (testi della pagina web) in italiano.
- **Formattazione**: `gofmt`. **Controlli**: `go vet`. Il codice deve passare entrambi.
- **Fine riga**: LF su tutti i sistemi, imposto da `.gitattributes` (`* text=auto eol=lf`).
- I file si creano solo quando un passo dello sviluppo li richiede.

## Punti in sospeso

Questi punti **non sono decisi**. Quando lo sviluppo arriva a uno di essi:

1. ci si ferma e si chiede all'utente, proponendo le opzioni con i loro pro e contro;
2. dopo la decisione, il punto si toglie da qui e la decisione si scrive in `docs/decisioni.md`.

Non vanno trattati come regole né risolti con valori scelti da soli, nemmeno se sembrano ovvi. Le voci "Idea" sono spunti emersi parlandone, non decisioni.

### Libreria

- [ ] **Come sono organizzate le cartelle delle light novel** sul NAS (serie, volumi, capitoli, nomi dei file). Serve un esempio reale prima di scrivere il codice che le legge.
- [ ] Percorso della cartella dei manga sul NAS, da scrivere nel file compose.
- [ ] Copertine. Idea: la prima pagina, caricata solo quando compare sullo schermo, senza creare miniature sul NAS.
- [ ] Immagini dentro le light novel: se ci sono e dove stanno.

### Lettore

- [ ] Manga: pagina singola, doppia o scorrimento verticale; direzione di lettura (da destra a sinistra); zoom.
- [ ] Quante pagine precaricare. Idea: le 2 o 3 successive.
- [ ] Light novel: quali regolazioni offrire (carattere, dimensione, margini, tema).
- [ ] Libreria JavaScript per trasformare il Markdown in HTML. Attenzione: i testi possono contenere HTML e codice; il risultato va ripulito prima di mostrarlo.
- [ ] Aspetto dell'elenco dei capitoli e del lettore (mockup da approvare).

### Segnalibro

- [ ] Se ricordare il punto di lettura e dove. Opzioni: nel browser (semplice, ma solo su quel dispositivo) oppure sul NAS (vale su tutti i dispositivi, ma il server deve salvare dati).
- [ ] Se servono più utenti e come distinguerli.

### Server, rete e container

- [ ] Verificare che la porta `8081` sia libera sul NAS, prima della pubblicazione.
- [ ] Durata della cache nel browser per immagini e testi.
- [ ] Accesso solo da casa o anche da Tailscale; login sì o no. Senza login la porta non deve mai essere raggiungibile da Internet.
- [ ] Volume Docker. Idea: in **sola lettura**, così l'app non può modificare né cancellare i file.
- [ ] Utente e permessi con cui gira il container. Idea: non root, come in `omv_photo`.
- [ ] Costruzione e pubblicazione dell'immagine. Idea: come in `omv_photo` (GitHub Actions a ogni tag, `ghcr.io`, `alpine:3`, mai `latest`).

### Test e licenze

- [ ] Test automatici e prove manuali prima di un rilascio.
- [ ] Licenze delle librerie di terzi e del progetto.
