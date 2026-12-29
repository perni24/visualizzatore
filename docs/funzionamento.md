# Funzionamento

## Avvio

Il programma controlla la configurazione prima di avviare il server: se `MANGA_DIR` non è valida, scrive il motivo nel terminale e si chiude senza rispondere a nessuna richiesta.

## Richieste

- `/`: la pagina con l'elenco dei manga.
- `/chapters.html?manga=<nome del manga>`: la pagina con i suoi capitoli.
- `/reader.html?manga=<nome del manga>&chapter=<file CBZ>`: il lettore, con le pagine di quel capitolo.
- `/api/manga`: l'elenco dei manga, in JSON.
- `/api/manga/<nome del manga>/chapters`: i nomi dei CBZ di quel manga, in JSON.
- `/api/manga/<nome del manga>/chapters/<file CBZ>/pages`: i nomi delle pagine di quel capitolo, in JSON.
- `/api/manga/<nome del manga>/chapters/<file CBZ>/pages/<nome della pagina>`: l'immagine di quella pagina.

Gli altri indirizzi danno errore 404. Le pagine, con CSS e JavaScript, sono dentro il programma: per vedere una modifica va riavviato.

## Tema

Finché non si usa il pulsante, la pagina segue il tema del dispositivo. Dopo il primo clic vale la scelta salvata in quel browser; per tornare a seguire il dispositivo vanno cancellati i dati del sito.

## Elenco dei manga

Il NAS invia la pagina vuota; il browser chiede poi l'elenco a `/api/manga` e mostra i titoli. Se non ci sono manga o la richiesta fallisce, la pagina lo dice con un messaggio.

Ogni cartella dentro `MANGA_DIR` è un manga e il suo nome è il titolo; i file sciolti si ignorano. Se la cartella non si può leggere, il motivo finisce nel terminale e il browser riceve solo un errore generico.

## Elenco dei capitoli

Si considerano solo i file `.cbz`, in ordine alfabetico. Il nome del manga arriva dal browser e non è fidato: la lettura è confinata dentro `MANGA_DIR`, quindi un percorso che prova a uscirne dà errore. Un manga inesistente dà errore 404.

Il NAS invia i nomi dei file interi; il browser ne ricava il titolo del capitolo.

## Pagine di un capitolo

Il NAS legge solo l'indice del CBZ, senza estrarre le immagini, e invia i nomi delle pagine in ordine alfabetico. Un capitolo inesistente dà errore 404; un CBZ rovinato dà errore 500, con il motivo nel terminale.

Per inviare una pagina, il NAS estrae in memoria solo quell'immagine e la invia senza convertirla. Si possono chiedere solo le immagini: gli altri file nel CBZ danno errore 404.

## Lettore

Il browser chiede i nomi delle pagine e crea un'immagine per ognuna. Le due modalità usano le stesse immagini; cambiando modalità si resta sulla stessa pagina.

Nello **scorrimento verticale** le pagine stanno una sotto l'altra. Il browser le scarica man mano che si scorre, poco prima che arrivino sullo schermo: quante in anticipo lo decide il browser. Finché un'immagine non è arrivata, il suo spazio è riservato con le proporzioni tipiche di una pagina.

A **pagina singola** si vede solo la pagina corrente, tutta nello schermo, e si scaricano anche le 2 successive.

Dopo l'ultima pagina ci sono i pulsanti per il capitolo successivo e il precedente; a pagina singola occupano una schermata a parte, che c'è anche prima della prima pagina, tranne nel primo capitolo. Il browser li ricava dall'elenco dei capitoli: il primo e l'ultimo capitolo ne hanno uno solo. Se l'elenco non arriva, i pulsanti mancano ma il capitolo si legge lo stesso.

La barra in alto resta visibile durante la lettura. Se si ricarica la pagina, la lettura riparte dall'inizio del capitolo.

## Dal codice al NAS

1. Un tag di versione (`v0.0.1`) mandato su GitHub avvia il rilascio, con il codice di quel commit. Un commit senza tag non pubblica nulla.
2. GitHub Actions esegue `build.sh`, che controlla il codice e lo compila. Se un controllo fallisce, non si pubblica nulla.
3. Il programma finisce in un'immagine Docker, pubblicata su `ghcr.io` con lo stesso numero di versione.
4. Il NAS scarica la versione indicata nel compose e la avvia.

Il NAS scarica senza credenziali, quindi l'immagine deve essere pubblica. Se il Pull dà accesso negato, si controlla su GitHub: Packages → `visualizzatore` → Package settings → Change visibility.
