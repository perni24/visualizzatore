async function fetchReaders() {
  const response = await fetch("/api/readers");
  if (!response.ok) {
    throw new Error(`Il server ha risposto ${response.status}`);
  }
  return response.json();
}
