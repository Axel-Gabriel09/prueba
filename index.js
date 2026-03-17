/* =======================
   STORAGE
======================= */
let pediatras = JSON.parse(localStorage.getItem("pediatras")) || [];
let pacientes = JSON.parse(localStorage.getItem("pacientes")) || [];

/* =======================
   CREAR PEDIATRA
======================= */
document.getElementById("createP").addEventListener("submit", e => {
    e.preventDefault();

    const user = createPUser.value.trim();
    const pass = createPPass.value.trim();

    if (pediatras.find(p => p.user === user)) {
        createPError.textContent = "El usuario ya existe";
        return;
    }

    pediatras.push({
        id: Date.now(),
        user,
        pass
    });

    localStorage.setItem("pediatras", JSON.stringify(pediatras));
    createPError.textContent = "Pediatra creado ✔";
});

/* =======================
   LOGIN PEDIATRA
======================= */
document.getElementById("loginP").addEventListener("submit", e => {
    e.preventDefault();

    const user = loginPUser.value.trim();
    const pass = loginPPass.value.trim();

    const pediatra = pediatras.find(p => p.user === user && p.pass === pass);

    if (!pediatra) {
        loginPError.textContent = "Credenciales incorrectas";
        return;
    }

    localStorage.setItem("session", JSON.stringify({
        role: "pediatra",
        id: pediatra.id
    }));

    window.location.href = "doctor.html";
});

/* =======================
   LOGIN PACIENTE
======================= */
document.getElementById("paciente").addEventListener("submit", e => {
    e.preventDefault();

    const user = pacienteUser.value.trim();
    const pass = pacientePass.value.trim();

    const paciente = pacientes.find(p => p.user === user && p.pass === pass);

    if (!paciente) {
        pacienteError.textContent = "Paciente no válido";
        return;
    }

    localStorage.setItem("session", JSON.stringify({
        role: "paciente",
        id: paciente.id,
        pediatraId: paciente.pediatraId
    }));

    window.location.href = "paciente.html";
});
