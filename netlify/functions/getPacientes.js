import { pool } from "./db.js";

export async function handler(event) {
  const { pediatraId } = event.queryStringParameters;

  const res = await pool.query(
    "SELECT * FROM pacientes WHERE pediatra_id=$1",
    [pediatraId]
  );

  return {
    statusCode: 200,
    body: JSON.stringify(res.rows)
  };
}