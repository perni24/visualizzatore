# Funzionamento

## Avvio

Il programma controlla la configurazione prima di avviare il server: se `MANGA_DIR` non è valida, scrive il motivo nel terminale e si chiude senza rispondere a nessuna richiesta.

## Richieste

- `/`: la pagina con l'elenco dei manga.
- `/chapters.html?manga=<nome del manga>`: la pagina con i suoi capitoli.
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

Il NAS invia i nomi dei file interi; il browser ne ricava il titolo del capitolo. I capitoli non si aprono ancora.

## Pagine di un capitolo

Il NAS legge solo l'indice del CBZ, senza estrarre le immagini, e invia i nomi delle pagine in ordine alfabetico. Un capitolo inesistente dà errore 404; un CBZ rovinato dà errore 500, con il motivo nel terminale.

Per inviare una pagina, il NAS estrae in memoria solo quell'immagine e la invia senza convertirla. Si possono chiedere solo le immagini: gli altri file nel CBZ danno errore 404. La pagina web non mostra ancora le immagini.
