import { neon } from '@netlify/neon';

export async function handler(event) {
  try {
    const { nombre, email, password } = JSON.parse(event.body);

    const sql = neon(process.env.NETLIFY_DATABASE_URL);

    // verificar si existe
    const existe = await sql`
      SELECT * FROM usuarios WHERE email = ${email}
    `;

    if (existe.length > 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: "Usuario ya existe" })
      };
    }

    // insertar
    await sql`
      INSERT INTO usuarios (nombre, email, password, role)
      VALUES (${nombre}, ${email}, ${password}, 'geriatra')
    `;

    return {
      statusCode: 200,
      body: JSON.stringify({ ok: true })
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
}