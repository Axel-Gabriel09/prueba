import { pool } from "./db.js";

export async function handler(event) {
  const { pacienteId } = event.queryStringParameters;

  const res = await pool.query(
    "SELECT * FROM registros_salud WHERE paciente_id=$1 ORDER BY fecha DESC",
    [pacienteId]
  );

  return {
    statusCode: 200,
    body: JSON.stringify(res.rows)
  };
}