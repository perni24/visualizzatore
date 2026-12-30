async function fetchChapters(manga) {
  const response = await fetch(`/api/manga/${encodeURIComponent(manga)}/chapters`);
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Il server ha risposto ${response.status}`);
  }
  return response.json();
}

function pagesUrl(manga, chapter) {
  return `/api/manga/${encodeURIComponent(manga)}/chapters/${encodeURIComponent(chapter)}/pages`;
}

async function fetchPages(manga, chapter) {
  const response = await fetch(pagesUrl(manga, chapter));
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

function parseChapter(file) {
  const match = file.match(/ - Capitolo (\d+(?:\.\d+)?) \(Vol\. (\d+)\)\.cbz$/i);
  if (!match) {
    return null;
  }
  return { number: removeLeadingZeros(match[1]), volume: removeLeadingZeros(match[2]) };
}

function chapterTitle(file) {
  const chapter = parseChapter(file);
  if (!chapter) {
    return file.replace(/\.cbz$/i, "");
  }
  return `Capitolo ${chapter.number} (Vol. ${chapter.volume})`;
}

function readerUrl(manga, file) {
  return `/reader.html?${new URLSearchParams({ manga, chapter: file })}`;
}
