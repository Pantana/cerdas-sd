import { GoogleGenAI, type Schema } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

const FALLBACK_MODELS = [
  DEFAULT_GEMINI_MODEL,
  "gemini-3.8-flash-lite",
  "gemini-2.5-flash-lite",
];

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
  timeoutMs?: number;
}

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function isModelNotFoundError(err: unknown): boolean {
  const msg = getErrorMessage(err);
  return (
    msg.includes("NOT_FOUND") ||
    msg.includes("404") ||
    msg.includes("no longer available")
  );
}

function isTransientOverloadError(err: unknown): boolean {
  const msg = getErrorMessage(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("overloaded") ||
    msg.includes("TIMEOUT")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`TIMEOUT: Agent melebihi batas ${ms}ms`)),
      ms
    );
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function buildModelCandidates(): string[] {
  const envFallbacks = (process.env.GEMINI_FALLBACK_MODELS || "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  const unique: string[] = [];
  for (const model of [GEMINI_MODEL, ...envFallbacks, ...FALLBACK_MODELS]) {
    if (model && !unique.includes(model)) {
      unique.push(model);
    }
  }
  return unique;
}

/**
 * Helper terpusat untuk memanggil Gemini Flash dengan Structured Outputs (JSON Schema).
 * Dilengkapi per-call timeout, auto-retry cepat untuk 503/429, dan fallback model otomatis.
 */
export async function runStructuredAgent<T>({
  systemInstruction,
  userPrompt,
  responseSchema,
  temperature = 0.4,
  timeoutMs = 22_000,
}: StructuredCallOptions): Promise<T> {
  const ai = getClient();
  const candidates = buildModelCandidates();

  let lastError: unknown = null;
  let response = null;

  for (const model of candidates) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: userPrompt,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              responseSchema,
              temperature,
            },
          }),
          timeoutMs
        );
        break;
      } catch (err) {
        lastError = err;

        if (isModelNotFoundError(err)) {
          break;
        }

        if (isTransientOverloadError(err)) {
          if (attempt === 0) {
            await sleep(600);
            continue;
          }
          break;
        }

        throw err;
      }
    }

    if (response) break;
  }

  if (!response) {
    if (lastError && isTransientOverloadError(lastError)) {
      throw new Error(
        "Server AI Gemini sedang sibuk atau lambat merespons. Tunggu beberapa detik lalu coba lagi ya!"
      );
    }
    throw lastError instanceof Error
      ? lastError
      : new Error("Gagal menghubungi server Gemini.");
  }

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Respons Gemini kosong saat menjalankan agent.");
  }

  try {
    return JSON.parse(text) as T;
  } catch (err) {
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
