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

function readerUrl(manga, file) {
  return `/reader.html?${new URLSearchParams({ manga, chapter: file })}`;
}
