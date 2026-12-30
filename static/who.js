const message = document.getElementById("message");
const readerList = document.getElementById("reader-list");

function chooseReader(name) {
  localStorage.setItem("reader", name);
  // Non href: con Indietro si tornerebbe a questa pagina.
  location.replace("/");
}

function showReaders(names) {
  for (const name of names) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "reader-name";
    button.textContent = name;
    button.addEventListener("click", () => chooseReader(name));

    const item = document.createElement("li");
    item.append(button);
    readerList.append(item);
  }
  message.textContent = "";
}

async function start() {
  try {
    showReaders(await fetchReaders());
  } catch (error) {
    console.error(error);
    message.textContent = "Impossibile caricare l'elenco dei lettori.";
  }
}

start();
