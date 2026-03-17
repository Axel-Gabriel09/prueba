document.addEventListener("DOMContentLoaded", () => {

    const session = JSON.parse(localStorage.getItem("session"));

    if (!session || session.role !== "pediatra") {
        window.location.href = "index.html";
        return;
    }

    // 👉 aquí sigue TODO tu código normal

    /* ===========================
   STORAGE Y ESTADO
=========================== */
let pacienteSeleccionado = null;
let alarmaActual = null;

let pacientes =
  JSON.parse(localStorage.getItem("pacientes")) || [
    { id: 1, nombre: "Juan Pérez" },
    { id: 2, nombre: "María López" }
  ];

let recordatoriosPorPaciente =
  JSON.parse(localStorage.getItem("recordatoriosPorPaciente")) || {};

/* ===========================
   ELEMENTOS
=========================== */
const form = document.getElementById("reminderForm");
const lista = document.getElementById("lista");
const logoutBtn = document.getElementById("logoutBtn");
const clock = document.getElementById("clock");

const pacientesPanel = document.getElementById("pacientesPanel");
const doctorPanel = document.getElementById("doctorPanel");
const listaPacientes = document.getElementById("listaPacientes");
const pacienteActual = document.getElementById("pacienteActual");
const backBtn = document.getElementById("backToPatients");

/* ===========================
   CERRAR SESIÓN
=========================== */
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedUser");
  window.location.href = "index.html";
});

/* ===========================
   RELOJ
=========================== */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  clock.textContent = `${h}:${m}:${s}`;
}
updateClock();
setInterval(updateClock, 1000);

/* ===========================
   PACIENTES
=========================== */
function mostrarPacientes() {
  listaPacientes.innerHTML = "";

  pacientes.forEach(p => {
    const div = document.createElement("div");
    div.className = "paciente-item";

    div.innerHTML = `
      <strong>${p.nombre}</strong>
      <div class="paciente-actions">
        <button onclick="editarPaciente(${p.id})">✏️</button>
        <button onclick="eliminarPaciente(${p.id})">🗑️</button>
      </div>
    `;

    div.onclick = (e) => {
      if (e.target.tagName === "BUTTON") return;
      seleccionarPaciente(p);
    };

    listaPacientes.appendChild(div);
  });

  localStorage.setItem("pacientes", JSON.stringify(pacientes));
}

function seleccionarPaciente(paciente) {
  pacienteSeleccionado = paciente;

  pacientesPanel.classList.add("hidden");
  doctorPanel.classList.remove("hidden");
  backBtn.classList.remove("hidden");

  pacienteActual.textContent = `Paciente: ${paciente.nombre}`;

  if (!recordatoriosPorPaciente[paciente.id]) {
    recordatoriosPorPaciente[paciente.id] = [];
  }

  mostrarRecordatorios();
}

backBtn.addEventListener("click", () => {
  pacienteSeleccionado = null;
  doctorPanel.classList.add("hidden");
  pacientesPanel.classList.remove("hidden");
  backBtn.classList.add("hidden");
});

/* ===========================
   EDITAR / ELIMINAR PACIENTES
=========================== */
function editarPaciente(id) {
  const paciente = pacientes.find(p => p.id === id);
  if (!paciente) return;

  const nuevoNombre = prompt("Nuevo nombre del paciente:", paciente.nombre);
  if (!nuevoNombre) return;

  paciente.nombre = nuevoNombre.trim();
  localStorage.setItem("pacientes", JSON.stringify(pacientes));
  mostrarPacientes();
}

function eliminarPaciente(id) {
  if (!confirm("¿Eliminar paciente y todos sus recordatorios?")) return;

  pacientes = pacientes.filter(p => p.id !== id);
  delete recordatoriosPorPaciente[id];

  localStorage.setItem("pacientes", JSON.stringify(pacientes));
  localStorage.setItem(
    "recordatoriosPorPaciente",
    JSON.stringify(recordatoriosPorPaciente)
  );

  mostrarPacientes();
}

/* ===========================
   CREAR RECORDATORIO
=========================== */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!pacienteSeleccionado) return;

  const nuevoRecordatorio = {
    id: Date.now(),
    fecha: fecha.value,
    hora: hora.value,
    medicamento: medicamento.value.trim(),
    dias: dias.value,
    instrucciones: instrucciones.value,
    imagen: imagen.files[0]
      ? URL.createObjectURL(imagen.files[0])
      : null,
    activa: true,
    sonando: false
  };

  recordatoriosPorPaciente[pacienteSeleccionado.id].push(
    nuevoRecordatorio
  );

  localStorage.setItem(
    "recordatoriosPorPaciente",
    JSON.stringify(recordatoriosPorPaciente)
  );

  form.reset();
  mostrarRecordatorios();
});

/* ===========================
   MOSTRAR RECORDATORIOS
=========================== */
function mostrarRecordatorios() {
  lista.innerHTML = "";

  const recordatorios =
    recordatoriosPorPaciente[pacienteSeleccionado.id];

  if (!recordatorios || recordatorios.length === 0) {
    lista.innerHTML = "<p>No hay recordatorios</p>";
    return;
  }

  recordatorios.forEach(r => {
    const div = document.createElement("div");
    div.className = "card mini";

    div.innerHTML = `
      <strong>${r.medicamento}</strong><br>
      📅 ${r.fecha} ⏰ ${r.hora}<br>
      🔁 Cada ${r.dias} días<br>
      📝 ${r.instrucciones || "Sin instrucciones"}
      ${r.imagen ? `<img src="${r.imagen}">` : ""}
      <div style="margin-top:10px; display:flex; gap:8px;">
        <button onclick="apagarAlarma(${r.id})">Apagar</button>
        <button onclick="eliminarRecordatorio(${r.id})">Eliminar</button>
      </div>
    `;

    lista.appendChild(div);
  });
}

/* ===========================
   REVISAR ALARMAS
=========================== */
setInterval(() => {
  if (!pacienteSeleccionado) return;

  const ahora = new Date();
  const recordatorios =
    recordatoriosPorPaciente[pacienteSeleccionado.id] || [];

  recordatorios.forEach(r => {
    if (!r.activa || r.sonando) return;

    const fechaHora = new Date(`${r.fecha}T${r.hora}`);
    if (ahora >= fechaHora) {
      activarAlarma(r);
    }
  });
}, 1000);

/* ===========================
   ALARMA
=========================== */
function activarAlarma(recordatorio) {
  recordatorio.sonando = true;

  alarmaActual = new Audio("alarma.wav");
  alarmaActual.loop = true;
  alarmaActual.play();

  localStorage.setItem(
    "recordatoriosPorPaciente",
    JSON.stringify(recordatoriosPorPaciente)
  );

  mostrarRecordatorios();
}

function apagarAlarma(id) {
  const recordatorios =
    recordatoriosPorPaciente[pacienteSeleccionado.id];

  const r = recordatorios.find(r => r.id === id);
  if (!r) return;

  if (alarmaActual) {
    alarmaActual.pause();
    alarmaActual.currentTime = 0;
    alarmaActual = null;
  }

  r.sonando = false;
  r.activa = false;

  localStorage.setItem(
    "recordatoriosPorPaciente",
    JSON.stringify(recordatoriosPorPaciente)
  );

  mostrarRecordatorios();
}

/* ===========================
   ELIMINAR RECORDATORIO
=========================== */
function eliminarRecordatorio(id) {
  if (!confirm("¿Eliminar este recordatorio?")) return;

  let recordatorios =
    recordatoriosPorPaciente[pacienteSeleccionado.id];

  recordatorios = recordatorios.filter(r => r.id !== id);
  recordatoriosPorPaciente[pacienteSeleccionado.id] = recordatorios;

  localStorage.setItem(
    "recordatoriosPorPaciente",
    JSON.stringify(recordatoriosPorPaciente)
  );

  mostrarRecordatorios();
}

/* ===========================
   INICIAL
=========================== */
mostrarPacientes();

});


