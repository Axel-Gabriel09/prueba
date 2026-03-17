// ======================= TEMA OSCURO / CLARO =======================
const themeBtn = document.getElementById("themeToggle");

function setTheme(theme) {
  document.body.classList.toggle("light", theme === "light");
  localStorage.setItem("theme", theme);
  if (themeBtn) themeBtn.textContent = theme === "light" ? "🌞" : "🌙";
}

// cargar tema guardado
const savedTheme = localStorage.getItem("theme") || "dark";
setTheme(savedTheme);

// cambiar tema
if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("light") ? "dark" : "light";
    setTheme(newTheme);
  });
}
