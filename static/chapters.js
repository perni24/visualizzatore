const manga = new URLSearchParams(location.search).get("manga") ?? "";
const message = document.getElementById("message");
const chapterList = document.getElementById("chapter-list");

function showChapters(files) {
  for (const file of files) {
    const link = document.createElement("a");
    link.href = readerUrl(manga, file);
    link.textContent = chapterTitle(file);

    const item = document.createElement("li");
    item.append(link);
    chapterList.append(item);
  }
  message.textContent = files.length === 0 ? "Nessun capitolo trovato." : "";
}

async function start() {
  try {
    const files = await fetchChapters(manga);
    if (files === null) {
      message.textContent = "Manga non trovato.";
      return;
    }
    document.title = manga;
    document.getElementById("manga-title").textContent = manga;
    showChapters(files);
  } catch (error) {
    console.error(error);
    message.textContent = "Impossibile caricare l'elenco dei capitoli.";
  }
}

start();
