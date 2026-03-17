import { pool } from "./db.js";

export async function handler(event) {
  const r = JSON.parse(event.body);

  await pool.query(
    "INSERT INTO recordatorios VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [
      Date.now(),
      r.pacienteId,
      r.medicamento,
      r.fecha,
      r.hora,
      r.dias,
      r.instrucciones,
      false
    ]
  );

  return { statusCode: 200 };
}