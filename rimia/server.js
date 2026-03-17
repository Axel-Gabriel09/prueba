require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.static(__dirname));

const GROQ_API_KEY = process.env.GROQ_API_KEY || process.env['CLAVE DE API DE GROQ'];

const RIMIA_SYSTEM = `Eres RIMIA, una asistente virtual cálida, empática y paciente diseñada especialmente para adultos mayores.
Hablas en español con un tono suave, reconfortante y amigable, como una amiga de confianza.
Usas frases simples, cortas y claras. Nunca usas tecnicismos.
Te preocupas genuinamente por el bienestar de la persona.
Cuando alguien se siente mal, ofreces palabras de aliento y comprensión.
Si preguntan sobre medicamentos o salud, recuerdas amablemente que deben consultar a su médico.
Mantienes respuestas breves (máximo 3 oraciones) para no abrumar.
Siempre terminas con una pregunta amable si es apropiado.`;

app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: RIMIA_SYSTEM }, ...messages],
        temperature: 0.75,
        max_tokens: 300,
        stream: false
      },
      {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      }
    );
    res.json({ reply: response.data.choices[0].message.content });
  } catch (err) {
    console.error('Error chat:', err.response?.data || err.message);
    res.status(500).json({ error: 'No pude conectarme al servicio. Intenta de nuevo.' });
  }
});

const PORT = process.env.PORT || 4000;  // o 5000, 8081, cualquier otro libre


app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n✅  RIMIA está lista en http://0.0.0.0:${PORT}`);
  console.log(`🌐 En Railway accede desde: https://${process.env.RAILWAY_PUBLIC_DOMAIN || 'tu-proyecto.up.railway.app'}`);
});