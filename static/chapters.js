const manga = new URLSearchParams(location.search).get("manga") ?? "";
const message = document.getElementById("message");
const chapterGroups = document.getElementById("chapter-groups");
const maxGroupSize = 15;

function groupByVolume(files) {
  const groups = [];
  for (const file of files) {
    const volume = parseChapter(file)?.volume;
    const last = groups.at(-1);
    // Senza volume un solo gruppo: diviso, avrebbe più gruppi con lo stesso titolo.
    const hasRoom = volume === undefined || last?.files.length < maxGroupSize;
    if (last && last.volume === volume && hasRoom) {
      last.files.push(file);
    } else {
      groups.push({ volume, files: [file] });
    }
  }
  return groups;
}

function groupTitle({ volume, files }) {
  if (volume === undefined) {
    return "Altri capitoli";
  }
  const first = parseChapter(files[0]).number;
  const last = parseChapter(files.at(-1)).number;
  const chapters = first === last ? `capitolo ${first}` : `capitoli ${first}–${last}`;
  return `Volume ${volume} (${chapters})`;
}

function chapterItem(file) {
  const chapter = parseChapter(file);
  const link = document.createElement("a");
  link.href = readerUrl(manga, file);
  link.textContent = chapter ? `Capitolo ${chapter.number}` : chapterTitle(file);

  const item = document.createElement("li");
  item.append(link);
  return item;
}

function groupElement(group) {
  const title = document.createElement("summary");
  title.textContent = groupTitle(group);

  const list = document.createElement("ul");
  list.className = "list";
  list.append(...group.files.map(chapterItem));

  const details = document.createElement("details");
  details.append(title, list);
  return details;
}

function showChapters(files, currentChapter) {
  const groups = groupByVolume(files);
  const elements = groups.map(groupElement);
  chapterGroups.append(...elements);

  const current = groups.findIndex((group) => group.files.includes(currentChapter));
  if (elements.length > 0) {
    elements[Math.max(current, 0)].open = true;
  }
  message.textContent = files.length === 0 ? "Nessun capitolo trovato." : "";
}

async function loadBookmark() {
  try {
    const bookmark = await fetchBookmark(manga);
    if (!bookmark) {
      return null;
    }
    const pages = await fetchPages(manga, bookmark.chapter);
    // Capitolo o pagina possono essere stati tolti dal NAS dopo il salvataggio.
    const index = pages?.indexOf(bookmark.page) ?? -1;
    return index === -1 ? null : { ...bookmark, pageNumber: index + 1 };
  } catch (error) {
    // Senza segnalibro l'elenco dei capitoli serve lo stesso.
    console.error(error);
    return null;
  }
}

function showContinueLink(bookmark) {
  if (!bookmark) {
    return;
  }
  const link = document.getElementById("continue-link");
  link.href = `${readerUrl(manga, bookmark.chapter)}&${new URLSearchParams({ page: bookmark.page })}`;
  link.textContent = `Continua: ${chapterTitle(bookmark.chapter)}, pagina ${bookmark.pageNumber}`;
  link.hidden = false;
}

async function start() {
  try {
    // Insieme: se il pulsante comparisse dopo, sposterebbe l'elenco sotto il dito.
    const [files, bookmark] = await Promise.all([fetchChapters(manga), loadBookmark()]);
    if (files === null) {
      message.textContent = "Manga non trovato.";
      return;
    }
    document.title = manga;
    document.getElementById("manga-title").textContent = manga;
    showContinueLink(bookmark);
    showChapters(files, bookmark?.chapter);
  } catch (error) {
    console.error(error);
    message.textContent = "Impossibile caricare l'elenco dei capitoli.";
  }
}

// Con Indietro il browser può mostrare la pagina com'era, con il segnalibro vecchio.
window.addEventListener("pageshow", async (event) => {
  if (event.persisted) {
    showContinueLink(await loadBookmark());
  }
});

start();
