import { pool } from "./db.js";

export async function handler(event) {
  const r = JSON.parse(event.body);

  await pool.query(
    "INSERT INTO registros_salud VALUES ($1,$2,$3,$4,$5,$6,$7)",
    [
      Date.now(),
      r.pacienteId,
      r.fecha,
      r.hora,
      r.glucosa,
      r.temperatura,
      r.saturacion
    ]
  );

  return { statusCode: 200 };
}