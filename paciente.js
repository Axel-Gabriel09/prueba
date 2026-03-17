const user = JSON.parse(localStorage.getItem("loggedUser"));
if (!user) location.href = "index.html";

let recordatorios = [];
let alarmaActual = null;

// CARGAR MEDS
async function cargarRecordatorios() {
  const res = await fetch(`/.netlify/functions/getRecordatorios?pacienteId=${user.id}`);
  recordatorios = await res.json();
  mostrarMedicamentos();
}

function mostrarMedicamentos() {
  const tabla = document.getElementById("tablaPaciente");
  tabla.innerHTML = "";

  recordatorios.forEach(m => {
    tabla.innerHTML += `
      <tr>
        <td>${m.medicamento}</td>
        <td>${m.hora}</td>
        <td>${m.instrucciones || "-"}</td>
        <td>${m.tomada ? "✅" : "<button onclick='confirmar(" + m.id + ")'>OK</button>"}</td>
      </tr>
    `;
  });
}

// CONFIRMAR
async function confirmar(id) {
  await fetch("/.netlify/functions/saveRecordatorio", {
    method: "POST",
    body: JSON.stringify({ id, tomada: true })
  });

  cargarRecordatorios();
}

// SALUD
document.getElementById("saludForm")?.addEventListener("submit", async e => {
  e.preventDefault();

  const ahora = new Date();

  await fetch("/.netlify/functions/saveSalud", {
    method: "POST",
    body: JSON.stringify({
      pacienteId: user.id,
      fecha: ahora.toISOString().split("T")[0],
      hora: ahora.toLocaleTimeString().slice(0,5),
      glucosa: glucosa.value,
      temperatura: temperatura.value,
      saturacion: saturacion.value
    })
  });
});

function toggleMenu() {
  document.getElementById("navMenu").classList.toggle("active");
}

cargarRecordatorios();