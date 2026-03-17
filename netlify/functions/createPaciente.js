import { neon } from '@netlify/neon';

export async function handler(event) {
  try {
    const { nombre, edad } = JSON.parse(event.body);

    const sql = neon(process.env.NETLIFY_DATABASE_URL);

    const result = await sql`
      INSERT INTO pacientes (nombre, edad)
      VALUES (${nombre}, ${edad})
      RETURNING *
    `;

    return {
      statusCode: 200,
      body: JSON.stringify(result[0])
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
}