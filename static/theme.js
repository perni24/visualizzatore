const deviceDark = window.matchMedia("(prefers-color-scheme: dark)");

function currentTheme() {
  const deviceTheme = deviceDark.matches ? "dark" : "light";
  return localStorage.getItem("theme") ?? deviceTheme;
}

function applyTheme() {
  const theme = currentTheme();
  document.documentElement.style.colorScheme = theme;
  document.documentElement.dataset.theme = theme;
}

function setupThemeButton() {
  const button = document.getElementById("theme-button");

  function updateLabel() {
    const label = currentTheme() === "dark" ? "Passa al tema chiaro" : "Passa al tema scuro";
    button.title = label;
    button.setAttribute("aria-label", label);
  }

  button.addEventListener("click", () => {
    localStorage.setItem("theme", currentTheme() === "dark" ? "light" : "dark");
    applyTheme();
    updateLabel();
  });

  deviceDark.addEventListener("change", () => {
    applyTheme();
    updateLabel();
  });

  updateLabel();
}

applyTheme();
document.addEventListener("DOMContentLoaded", setupThemeButton);
