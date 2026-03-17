import { neon } from '@netlify/neon';

export async function handler(event) {
  try {
    const { email, password } = JSON.parse(event.body);

    const sql = neon(process.env.NETLIFY_DATABASE_URL);

    const users = await sql`
      SELECT * FROM usuarios 
      WHERE email = ${email} 
      AND password = ${password}
    `;

    if (users.length === 0) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: "Usuario no existe" })
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(users[0])
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message })
    };
  }
}