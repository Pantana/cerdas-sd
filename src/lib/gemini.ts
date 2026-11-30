import { GoogleGenAI, type Schema } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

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

function isModelNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("NOT_FOUND") ||
    msg.includes("404") ||
    msg.includes("no longer available")
  );
}

/**
 * Helper terpusat untuk memanggil Gemini Flash dengan Structured Outputs (JSON Schema).
 * Otomatis fallback ke gemini-3.8-flash jika model lama (misal gemini-2.5-flash) mengembalikan 404.
 */
export async function runStructuredAgent<T>({
  systemInstruction,
  userPrompt,
  responseSchema,
  temperature = 0.4,
}: StructuredCallOptions): Promise<T> {
  const ai = getClient();

  const callModel = (model: string) =>
    ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature,
      },
    });

  let response;
  try {
    response = await callModel(GEMINI_MODEL);
  } catch (err) {
    if (GEMINI_MODEL !== DEFAULT_GEMINI_MODEL && isModelNotFoundError(err)) {
      response = await callModel(DEFAULT_GEMINI_MODEL);
    } else {
      throw err;
    }
  }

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
