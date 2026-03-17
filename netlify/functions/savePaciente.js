import { pool } from "./db.js";

export async function handler(event) {
  const p = JSON.parse(event.body);

  await pool.query(
    "INSERT INTO pacientes VALUES ($1,$2,$3,$4,$5)",
    [Date.now(), p.nombre, p.usuario, p.password, p.pediatraId]
  );

  return { statusCode: 200 };
}