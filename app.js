const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

// LOGIN
loginForm?.addEventListener("submit", async e => {
  e.preventDefault();

  const usuario = document.getElementById("loginUser").value;
  const password = document.getElementById("loginPass").value;

  const res = await fetch("/.netlify/functions/loginUser", {
    method: "POST",
    body: JSON.stringify({ usuario, password })
  });

  const user = await res.json();

  if (!user) return alert("Credenciales incorrectas");

  localStorage.setItem("loggedUser", JSON.stringify(user));

  if (user.role === "pediatra") location.href = "panel.html";
  else location.href = "paciente.html";
});

// REGISTRO
registerForm?.addEventListener("submit", async e => {
  e.preventDefault();

  const usuario = document.getElementById("regUser").value;
  const password = document.getElementById("regPass").value;

  await fetch("/.netlify/functions/registerUser", {
    method: "POST",
    body: JSON.stringify({ usuario, password })
  });

  alert("Usuario creado");
});