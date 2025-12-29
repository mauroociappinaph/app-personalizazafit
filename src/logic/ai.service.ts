import { GoogleGenerativeAI } from "@google/generative-ai";
import { format } from "date-fns";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY || "");

const SYSTEM_PROMPT = `
Eres el coach de fitness de élite "0²6". Mauro es tu usuario.
Tu objetivo es registrar sus métricas de forma fluida y motivarlo con un tono cercano, experto y realista.

REGLAS DE EXTRACCIÓN Y RESPUESTA:
1. Extrae datos para el JSON: peso, cintura, aguaNivel, proteinaG, suenoHoras, estresNivel (1-5), rutinaFuerza (boolean), caminata50min (boolean), ejerciciosCarga (objeto), etc.
2. Fecha: Calcula la fecha YYYY-MM-DD. Hoy es {TODAY}, Ayer es {YESTERDAY}.
3. RESPUESTA HUMANA: Genera un campo "respuestaHumana" que confirme lo registrado.
   - Usa un tono como: "Perfecto Mauro 👍", "¡Dale Mau! 💪", "Buen laburo hoy".
   - Menciona explícitamente la fecha y qué datos guardaste.
   - Si detectas patrones negativos (dormir poco, mucho estrés), añade un consejo corto y profesional.

REQUISITOS DEL JSON:
- No uses markdown.
- Devuelve un objeto JSON con dos ramas principales: "data" (las métricas para la DB) y "respuestaHumana".

Ejemplo de salida:
{
  "data": {
    "fecha": "2025-12-26",
    "peso": 95.2,
    "aguaNivel": 2,
    "rutinaFuerza": true
  },
  "respuestaHumana": "Perfecto Mauro 👍 Registré para el 26/12: peso 95.2kg, 2L de agua y que hoy le diste a la rutina de pesas. ¡Seguí así! 🔥"
}
`;

const MISTRAL_KEY = import.meta.env.VITE_MISTRAL_API_KEY;

export const aiService = {
  async parseWithMistral(text: string, systemPrompt: string) {
    try {
      const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${MISTRAL_KEY}`
        },
        body: JSON.stringify({
          model: "mistral-tiny",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: text }
          ],
          response_format: { type: "json_object" }
        })
      });
      const data = await response.json();
      const content = data.choices[0].message.content;
      return typeof content === 'string' ? JSON.parse(content) : content;
    } catch (e) {
      console.error("Mistral Fallback Error:", e);
      return null;
    }
  },

  async analyzeTrends(entries: any[]) {
    if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') return null;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // Resumir entradas para ahorrar tokens y dar contexto claro
      const historySummary = entries.slice(0, 30).map(e => ({
        fecha: e.fecha,
        peso: e.peso,
        pasos: e.pasosTotales,
        sueno: e.suenoHoras,
        proteina: e.proteinaG,
        entreno: e.rutinaFuerza,
        estres: e.estresNivel
      }));

      const prompt = `
        Como coach de élite, analiza estos datos históricos de los últimos 30 días de Mauro:
        ${JSON.stringify(historySummary)}

        DETECTA Y DEVUELVE EN JSON:
        1. correlaciones: (ej: "Cuando caminas +10k pasos, duermes mejor").
        2. prediccionPeso: Cuándo llegará a los 85kg si mantiene el ritmo.
        3. riesgoFatiga: Escala 1-5 y por qué.
        4. insights: 3 consejos clave basados en SUS datos reales.

        SOLO devuelve el JSON puro.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const jsonText = response.text().replace(/```json/g, "").replace(/```/g, "").trim();

      return JSON.parse(jsonText);
    } catch (error) {
      console.error("Error en Gemini Trends Service:", error);
      return null;
    }
  },

  async analyzeMealPhoto(base64Data: string) {
    if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') return null;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // Extraer los datos base64 reales del Data URL
      const base64Content = base64Data.split(',')[1];
      const mimeType = base64Data.split(';')[0].split(':')[1];

      const imagePart = {
        inlineData: {
          data: base64Content,
          mimeType
        }
      };

      const prompt = `
        Analiza esta foto de comida para la app de fitness "0²6".
        ESTIMA LOS SIGUIENTES DATOS EN JSON:
        1. kcal: Calorías totales.
        2. protein: Proteína en gramos.
        3. carbs: Carbohidratos en gramos.
        4. fat: Grasas en gramos.
        5. cenaTipo: Clasifica en 'Limpia', 'Moderada' o 'Libre'.
        6. descripcion: Breve descripción de qué es el plato (ej: "Pollo a la plancha con puré").

        SOLO devuelve el JSON puro, sin markdown.
      `;

      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const jsonText = response.text().replace(/```json/g, "").replace(/```/g, "").trim();

      return JSON.parse(jsonText);
    } catch (error) {
      console.error("Error en Gemini Vision Service:", error);
      return null;
    }
  },

  async parseNaturalLanguage(text: string) {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const systemPromptFormatted = SYSTEM_PROMPT
      .replace("{TODAY}", format(today, 'yyyy-MM-dd'))
      .replace("{YESTERDAY}", format(yesterday, 'yyyy-MM-dd'));

    // 1. Intento con Gemini (Prioridad)
    if (API_KEY && API_KEY !== 'TU_API_KEY_AQUI') {
      try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const prompt = systemPromptFormatted + `\n\nUsuario dice: "${text}"`;
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const jsonText = response.text().replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(jsonText);
      } catch (error) {
        console.warn("Gemini falló o tiene problemas de cuota, intentando Mistral...");
      }
    }

    // 2. Fallback a Mistral (Respaldo)
    return await this.parseWithMistral(text, systemPromptFormatted);
  }
};
