import { GoogleGenAI, Type } from "@google/genai";
import { Platform, Tone, GeneratedContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePost = async (
  topic: string,
  platform: Platform,
  tone: Tone
): Promise<GeneratedContent> => {
  
  const modelId = "gemini-2.5-flash"; // Fast and good for text generation

  const prompt = `Genera un post para ${platform} sobre el tema: "${topic}".
  El tono debe ser: ${tone}.
  Incluye sugerencias de hashtags relevantes.
  Si la plataforma es visual (Instagram, Facebook), incluye una breve descripción para una imagen sugerida.
  El contenido debe estar optimizado para la plataforma seleccionada (longitud, estilo).`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: {
              type: Type.STRING,
              description: "El cuerpo principal del texto del post.",
            },
            hashtags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de hashtags sin el símbolo #, solo el texto.",
            },
            imagePrompt: {
              type: Type.STRING,
              description: "Descripción visual para generar una imagen (opcional).",
            },
          },
          required: ["text", "hashtags"],
        },
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");
    
    return JSON.parse(jsonText) as GeneratedContent;

  } catch (error) {
    console.error("Error generating post:", error);
    throw error;
  }
};
