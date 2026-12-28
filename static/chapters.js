const manga = new URLSearchParams(location.search).get("manga") ?? "";
const message = document.getElementById("message");
const chapterList = document.getElementById("chapter-list");

async function fetchChapters() {
  const response = await fetch(`/api/manga/${encodeURIComponent(manga)}/chapters`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Il server ha risposto ${response.status}`);
  }
  return response.json();
}

function removeLeadingZeros(number) {
  return number.replace(/^0+(?=\d)/, "");
}

function chapterTitle(file) {
  const match = file.match(/ - Capitolo (\d+(?:\.\d+)?) \(Vol\. (\d+)\)\.cbz$/i);
  if (!match) {
    return file.replace(/\.cbz$/i, "");
  }
  const [, chapter, volume] = match;
  return `Capitolo ${removeLeadingZeros(chapter)} (Vol. ${removeLeadingZeros(volume)})`;
}

function showChapters(files) {
  for (const file of files) {
    const item = document.createElement("li");
    item.textContent = chapterTitle(file);
    chapterList.append(item);
  }
  message.textContent = files.length === 0 ? "Nessun capitolo trovato." : "";
}

async function start() {
  try {
    const files = await fetchChapters();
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
