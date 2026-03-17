const user = JSON.parse(localStorage.getItem("loggedUser"));
if (!user || user.role !== "pediatra") location.href = "index.html";

let pacientes = [];
let pacienteSeleccionado = null;

async function cargarPacientes() {
  const res = await fetch(`/.netlify/functions/getPacientes?pediatraId=${user.id}`);
  pacientes = await res.json();
  mostrarPacientes();
}

function mostrarPacientes() {
  const lista = document.getElementById("listaPacientes");
  lista.innerHTML = "";

  pacientes.forEach(p => {
    lista.innerHTML += `
      <li onclick="seleccionarPaciente(${p.id})">
        ${p.nombre}
      </li>
    `;
  });
}

function seleccionarPaciente(id) {
  pacienteSeleccionado = pacientes.find(p => p.id === id);
  cargarRecordatorios();
}

// CREAR PACIENTE
document.getElementById("formPaciente")?.addEventListener("submit", async e => {
  e.preventDefault();

  const nombre = nombrePaciente.value;
  const usuario = usuarioPaciente.value;
  const password = passPaciente.value;

  await fetch("/.netlify/functions/savePaciente", {
    method: "POST",
    body: JSON.stringify({
      nombre,
      usuario,
      password,
      pediatraId: user.id
    })
  });

  cargarPacientes();
});

// RECORDATORIOS
let recordatorios = [];

async function cargarRecordatorios() {
  const res = await fetch(`/.netlify/functions/getRecordatorios?pacienteId=${pacienteSeleccionado.id}`);
  recordatorios = await res.json();
  mostrarRecordatorios();
}

function mostrarRecordatorios() {
  const tabla = document.getElementById("tablaRecordatorios");
  tabla.innerHTML = "";

  recordatorios.forEach(r => {
    tabla.innerHTML += `
      <tr>
        <td>${r.medicamento}</td>
        <td>${r.fecha}</td>
        <td>${r.hora}</td>
        <td>${r.instrucciones || "-"}</td>
      </tr>
    `;
  });
}

// CREAR RECORDATORIO
document.getElementById("formRecordatorio")?.addEventListener("submit", async e => {
  e.preventDefault();

  await fetch("/.netlify/functions/saveRecordatorio", {
    method: "POST",
    body: JSON.stringify({
      pacienteId: pacienteSeleccionado.id,
      medicamento: medicamento.value,
      fecha: fecha.value,
      hora: hora.value,
      dias: dias.value,
      instrucciones: instrucciones.value
    })
  });

  cargarRecordatorios();
});

// MENU
function toggleMenu() {
  document.getElementById("navMenu").classList.toggle("active");
}

cargarPacientes();