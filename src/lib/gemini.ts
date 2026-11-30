import { GoogleGenAI, type Schema } from "@google/genai";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function hasGeminiApiKey(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "your_gemini_api_key_here");
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY belum dikonfigurasi pada environment variable.");
  }
  return new GoogleGenAI({ apiKey });
}

interface StructuredCallOptions {
  systemInstruction: string;
  userPrompt: string;
  responseSchema: Schema;
  temperature?: number;
}

/**
 * Helper terpusat untuk memanggil Gemini 2.5 Flash dengan Structured Outputs (JSON Schema).
 * Memastikan setiap agent mengembalikan JSON valid sesuai kontrak TypeScript.
 */
export async function runStructuredAgent<T>({
  systemInstruction,
  userPrompt,
  responseSchema,
  temperature = 0.4,
}: StructuredCallOptions): Promise<T> {
  const ai = getClient();

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: userPrompt,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema,
      temperature,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Respons Gemini kosong saat menjalankan agent.");
  }

  try {
    return JSON.parse(text) as T;
  } catch (err) {
    // Fallback strip markdown code fence jika sesekali muncul
    const cleaned = text.replace(/^```json\s*/i, "").replace(/\s*```$/i, "").trim();
    try {
      return JSON.parse(cleaned) as T;
    } catch {
      throw new Error(
        `Gagal mem-parsing JSON dari agent: ${err instanceof Error ? err.message : "unknown error"}`
      );
    }
  }
}
