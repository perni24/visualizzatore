# Funzionamento

## Avvio

Il programma controlla la configurazione prima di avviare il server: se `MANGA_DIR`, `DATA_DIR` o `READERS` non sono valide, o se in `DATA_DIR` non si può scrivere, scrive il motivo nel terminale e si chiude senza rispondere a nessuna richiesta.

## Richieste

- `/`: la pagina con l'elenco dei manga.
- `/who.html`: la scelta di chi legge.
- `/chapters.html?manga=<nome del manga>`: la pagina con i suoi capitoli.
- `/reader.html?manga=<nome del manga>&chapter=<file CBZ>`: il lettore, con le pagine di quel capitolo. Con `&page=<nome della pagina>` si apre da quella pagina.
- `/api/readers`: i nomi di chi può leggere, in JSON.
- `/api/readers/<nome>/bookmarks`: i segnalibri di quel lettore, in JSON.
- `PUT /api/readers/<nome>/bookmarks/<nome del manga>`: salva il segnalibro, per esempio `{"chapter": "<file CBZ>", "page": "<nome della pagina>"}`.
- `/api/manga`: l'elenco dei manga, in JSON.
- `/api/manga/<nome del manga>/chapters`: i nomi dei CBZ di quel manga, in JSON.
- `/api/manga/<nome del manga>/chapters/<file CBZ>/pages`: i nomi delle pagine di quel capitolo, in JSON.
- `/api/manga/<nome del manga>/chapters/<file CBZ>/pages/<nome della pagina>`: l'immagine di quella pagina.

Gli altri indirizzi danno errore 404. Le pagine, con CSS e JavaScript, sono dentro il programma: per vedere una modifica va riavviato.

## Tema

Finché non si usa il pulsante, la pagina segue il tema del dispositivo. Dopo il primo clic vale la scelta salvata in quel browser; per tornare a seguire il dispositivo vanno cancellati i dati del sito.

## Chi legge

La pagina dei manga controlla che il nome salvato nel browser sia ancora nell'elenco del NAS; se manca o non c'è più, manda a `/who.html`. Il nome compare in alto e toccandolo si cambia lettore.

## Segnalibri

In `DATA_DIR` c'è un file per lettore, `<nome>.json`, che per ogni manga contiene l'ultimo capitolo e la pagina. Il NAS salva solo lettori, manga, capitoli e pagine che esistono; il resto dà errore 404.

Il lettore invia la pagina dopo 3 secondi che la si guarda e, quando si esce o si cambia app, quella corrente. Se un capitolo si chiude prima del primo salvataggio, il segnalibro non cambia. Nello scorrimento vale la pagina in cima allo schermo. Se il salvataggio non riesce la lettura continua e il motivo è nella console del browser.

Nella pagina dei capitoli il pulsante "Continua" apre il lettore alla pagina salvata. Manca se quel manga non è ancora stato iniziato, o se il capitolo o la pagina non ci sono più sul NAS.

Un salvataggio alla volta riscrive tutto il file: prima in un file `.tmp`, poi rinominato al posto del vecchio, che così non resta mai scritto a metà. Un file rovinato non si sovrascrive: il salvataggio dà errore 500, con il motivo nel terminale.

## Elenco dei manga

Il NAS invia la pagina vuota; il browser chiede poi l'elenco a `/api/manga` e mostra i titoli. Se non ci sono manga o la richiesta fallisce, la pagina lo dice con un messaggio.

Ogni cartella dentro `MANGA_DIR` è un manga e il suo nome è il titolo; i file sciolti si ignorano. Se la cartella non si può leggere, il motivo finisce nel terminale e il browser riceve solo un errore generico.

## Elenco dei capitoli

Si considerano solo i file `.cbz`, in ordine alfabetico. Il nome del manga arriva dal browser e non è fidato: la lettura è confinata dentro `MANGA_DIR`, quindi un percorso che prova a uscirne dà errore. Un manga inesistente dà errore 404.

Il NAS invia i nomi dei file interi; il browser ne ricava capitolo e volume e li raggruppa. I file che non seguono lo schema finiscono in "Altri capitoli", con il nome intero.

## Pagine di un capitolo

Il NAS legge solo l'indice del CBZ, senza estrarre le immagini, e invia i nomi delle pagine in ordine alfabetico. Un capitolo inesistente dà errore 404; un CBZ rovinato dà errore 500, con il motivo nel terminale.

Per inviare una pagina, il NAS estrae in memoria solo quell'immagine e la invia senza convertirla. Si possono chiedere solo le immagini: gli altri file nel CBZ danno errore 404.

## Lettore

Il browser chiede i nomi delle pagine e crea un'immagine per ognuna. Le due modalità usano le stesse immagini; cambiando modalità si resta sulla stessa pagina.

Nello **scorrimento verticale** le pagine stanno una sotto l'altra. Il browser le scarica man mano che si scorre, poco prima che arrivino sullo schermo: quante in anticipo lo decide il browser. Finché un'immagine non è arrivata, il suo spazio è riservato con le proporzioni tipiche di una pagina.

A **pagina singola** si vede solo la pagina corrente, tutta nello schermo, e si scaricano anche le 2 successive.

Dopo l'ultima pagina ci sono i pulsanti per il capitolo successivo e il precedente; a pagina singola occupano una schermata a parte, che c'è anche prima della prima pagina, tranne nel primo capitolo. Il browser li ricava dall'elenco dei capitoli: il primo e l'ultimo capitolo ne hanno uno solo. Se l'elenco non arriva, i pulsanti mancano ma il capitolo si legge lo stesso.

La barra in alto resta visibile durante la lettura. Se si ricarica la pagina, la lettura riparte dal punto in cui il capitolo era stato aperto: dall'inizio, o dalla pagina di "Continua".

## Dal codice al NAS

1. Un tag di versione (`v0.0.1`) mandato su GitHub avvia il rilascio, con il codice di quel commit. Un commit senza tag non pubblica nulla.
2. GitHub Actions esegue `build.sh`, che controlla il codice e lo compila. Se un controllo fallisce, non si pubblica nulla.
3. Il programma finisce in un'immagine Docker, pubblicata su `ghcr.io` con lo stesso numero di versione.
4. Il NAS scarica la versione indicata nel compose e la avvia.

Il NAS scarica senza credenziali, quindi l'immagine deve essere pubblica. Se il Pull dà accesso negato, si controlla su GitHub: Packages → `visualizzatore` → Package settings → Change visibility.
