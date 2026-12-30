const params = new URLSearchParams(location.search);
const manga = params.get("manga") ?? "";
const chapter = params.get("chapter") ?? "";
const startPage = params.get("page");
const message = document.getElementById("message");
const header = document.querySelector("header");
const pages = document.getElementById("pages");
const images = pages.getElementsByTagName("img");
const pagesAhead = 2;
const saveDelay = 3000;
let currentPage;
let pageToSave;
let savedPage;
let saveTimer;

function showHeader() {
  const title = chapterTitle(chapter);
  document.title = `${title} - ${manga}`;
  document.getElementById("chapter-title").textContent = title;
  document.getElementById("chapters-link").href = `/chapters.html?manga=${encodeURIComponent(manga)}`;
}

function showPages(names) {
  names.forEach((name, index) => {
    const image = document.createElement("img");
    // Prima di src: altrimenti il browser può iniziare subito a scaricare l'immagine.
    image.loading = "lazy";
    image.alt = `Pagina ${index + 1}`;
    image.dataset.name = name;
    image.src = `${pagesUrl(manga, chapter)}/${encodeURIComponent(name)}`;
    pages.append(image);
  });
  message.textContent = names.length === 0 ? "Nessuna pagina trovata." : "";
}

function chapterLink(file, text) {
  const link = document.createElement("a");
  link.href = readerUrl(manga, file);
  link.textContent = text;
  return link;
}

function chapterScreen(className, label, links) {
  const screen = document.createElement("nav");
  screen.className = className;
  screen.dataset.label = label;
  screen.append(...links);
  return screen;
}

// Le schermate stanno tra le pagine: così a pagina singola si sfogliano come le altre.
async function addChapterScreens() {
  const files = await fetchChapters(manga);
  const index = files.indexOf(chapter);
  const previous = files[index - 1];
  const next = files[index + 1];

  function links(...names) {
    return names.filter(Boolean).map((name) =>
      chapterLink(name, name === next ? `${chapterTitle(name)} →` : `← ${chapterTitle(name)}`));
  }

  if (previous) {
    pages.prepend(chapterScreen("chapter-start", "Inizio", links(previous, next)));
  }
  if (previous || next) {
    pages.append(chapterScreen("chapter-end", "Fine", links(next, previous)));
  }
}

function currentMode() {
  return localStorage.getItem("mode") ?? "scroll";
}

function applyMode() {
  const mode = currentMode();
  document.documentElement.dataset.mode = mode;

  const button = document.getElementById("mode-button");
  const label = mode === "single" ? "Passa allo scorrimento" : "Passa alla pagina singola";
  button.title = label;
  button.setAttribute("aria-label", label);
}

function nextPage() {
  return currentPage?.nextElementSibling;
}

function previousPage() {
  return currentPage?.previousElementSibling;
}

function showPage(page) {
  if (!page) {
    return;
  }
  currentPage?.classList.remove("current");
  page.classList.add("current");
  currentPage = page;
  trackPage(page);

  const pageNumber = document.getElementById("page-number");
  const index = [...images].indexOf(page);
  if (index === -1) {
    pageNumber.textContent = page.dataset.label;
    return;
  }
  pageNumber.textContent = `${index + 1} / ${images.length}`;

  // Le pagine nascoste con "lazy" non si scaricherebbero mai.
  for (const image of [...images].slice(index, index + 1 + pagesAhead)) {
    image.loading = "eager";
  }
}

function pageOnScreen() {
  const top = header.getBoundingClientRect().bottom;
  return [...pages.children].find((page) => page.getBoundingClientRect().bottom > top);
}

function trackPage(page) {
  // Le schermate di cambio capitolo non hanno nome: resta valida l'ultima pagina letta.
  if (!page?.dataset.name || page === pageToSave) {
    return;
  }
  pageToSave = page;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(savePage, saveDelay);
}

function savePage() {
  if (pageToSave === savedPage) {
    return;
  }
  savedPage = pageToSave;
  saveBookmark(manga, { chapter, page: savedPage.dataset.name });
}

function handleScroll() {
  if (currentMode() === "scroll") {
    trackPage(pageOnScreen());
  }
}

function handleExit() {
  // Un capitolo aperto per sbaglio e chiuso subito non deve spostare il segnalibro.
  if (savedPage) {
    savePage();
  }
}

function toggleMode() {
  if (currentMode() === "scroll") {
    // Prima di applyMode, che nasconde le pagine e fa perdere il punto di lettura.
    const page = pageOnScreen();
    localStorage.setItem("mode", "single");
    applyMode();
    showPage(page);
  } else {
    localStorage.setItem("mode", "scroll");
    applyMode();
    document.getElementById("page-number").textContent = "";
    currentPage?.scrollIntoView();
  }
}

function handleClick(event) {
  if (currentMode() !== "single" || event.target.closest("header, a")) {
    return;
  }
  const rightSide = event.clientX >= window.innerWidth / 2;
  showPage(rightSide ? nextPage() : previousPage());
}

function handleKey(event) {
  // Alt e freccia sono Indietro e Avanti del browser.
  if (currentMode() !== "single" || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  if (event.key === "ArrowRight") {
    showPage(nextPage());
  } else if (event.key === "ArrowLeft") {
    showPage(previousPage());
  }
}

async function start() {
  showHeader();
  applyMode();
  document.getElementById("mode-button").addEventListener("click", toggleMode);
  document.addEventListener("click", handleClick);
  document.addEventListener("keydown", handleKey);
  document.addEventListener("scroll", handleScroll);
  // Sul telefono, cambiando app, l'uscita dalla pagina può non essere mai segnalata.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      handleExit();
    }
  });
  window.addEventListener("pagehide", handleExit);
  try {
    const names = await fetchPages(manga, chapter);
    if (names === null) {
      message.textContent = "Capitolo non trovato.";
      return;
    }
    showPages(names);
    const firstPage = [...images].find((image) => image.dataset.name === startPage) ?? images[0];
    if (currentMode() === "single") {
      showPage(firstPage);
    } else {
      if (firstPage !== images[0]) {
        firstPage.scrollIntoView();
      }
      handleScroll();
    }
  } catch (error) {
    console.error(error);
    message.textContent = "Impossibile caricare il capitolo.";
    return;
  }

  // Separato: se l'elenco dei capitoli non arriva, il capitolo si legge lo stesso.
  try {
    await addChapterScreens();
  } catch (error) {
    console.error(error);
  }
}

start();
