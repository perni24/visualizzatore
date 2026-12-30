const message = document.getElementById("message");
const mangaList = document.getElementById("manga-list");

async function fetchManga() {
  const response = await fetch("/api/manga");
  if (!response.ok) {
    throw new Error(`Il server ha risposto ${response.status}`);
  }
  return response.json();
}

function showManga(names) {
  for (const name of names) {
    const link = document.createElement("a");
    link.href = `/chapters.html?manga=${encodeURIComponent(name)}`;
    // Non innerHTML: un nome di cartella con dentro del codice HTML verrebbe eseguito.
    link.textContent = name;

    const item = document.createElement("li");
    item.append(link);
    mangaList.append(item);
  }
  message.textContent = names.length === 0 ? "Nessun manga trovato." : "";
}

async function start() {
  try {
    const reader = localStorage.getItem("reader");
    // Il nome salvato può essere stato tolto dall'elenco sul NAS.
    if (!(await fetchReaders()).includes(reader)) {
      location.replace("/who.html");
      return;
    }
    document.getElementById("reader-link").textContent = reader;
    showManga(await fetchManga());
  } catch (error) {
    console.error(error);
    message.textContent = "Impossibile caricare l'elenco dei manga.";
  }
}

start();
