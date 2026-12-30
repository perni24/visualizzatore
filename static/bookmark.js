function bookmarksUrl(reader) {
  return `/api/readers/${encodeURIComponent(reader)}/bookmarks`;
}

async function fetchBookmark(manga) {
  const reader = localStorage.getItem("reader");
  if (reader === null) {
    return undefined;
  }
  const response = await fetch(bookmarksUrl(reader));
  if (!response.ok) {
    throw new Error(`Il server ha risposto ${response.status}`);
  }
  const bookmarks = await response.json();
  return bookmarks[manga];
}

async function saveBookmark(manga, bookmark) {
  const reader = localStorage.getItem("reader");
  if (reader === null) {
    return;
  }
  try {
    const response = await fetch(`${bookmarksUrl(reader)}/${encodeURIComponent(manga)}`, {
      method: "PUT",
      body: JSON.stringify(bookmark),
      // Senza, il browser annulla la richiesta quando si esce dalla pagina.
      keepalive: true,
    });
    if (!response.ok) {
      throw new Error(`Il server ha risposto ${response.status}`);
    }
  } catch (error) {
    // Un segnalibro non salvato non deve interrompere la lettura.
    console.error(error);
  }
}
