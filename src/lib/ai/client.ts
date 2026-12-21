import { GoogleGenAI } from "@google/genai";
import { getServerAiConfig } from "@/lib/config";

// Best-effort in-memory per-minute throttle (zero-cost guard alongside DB daily quota)
const minuteHits = new Map<string, number[]>();
const MAX_PER_MINUTE = 6;

export function checkPerMinuteThrottle(userId: string): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const existing = (minuteHits.get(userId) ?? []).filter((ts) => ts > windowStart);
  if (existing.length >= MAX_PER_MINUTE) {
    minuteHits.set(userId, existing);
    return false;
  }
  existing.push(now);
  minuteHits.set(userId, existing);
  return true;
}

export function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /429|quota|rate.?limit|resource.?exhausted/i.test(msg);
}

export function isModelUnavailableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /404|not.?found|model.*unavailable|unsupported model/i.test(msg);
}

/**
 * Streams a response from Gemini using `@google/genai`.
 * Tries fallback models ONLY when a model is unavailable (never on 429/quota errors).
 */
export async function streamGeminiResponse(params: {
  systemInstruction: string;
  userContent: string;
}): Promise<{ stream: AsyncGenerator<string, void, unknown>; model: string }> {
  const cfg = getServerAiConfig();
  if (!cfg.apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const ai = new GoogleGenAI({ apiKey: cfg.apiKey });
  let lastError: unknown = null;

  for (const modelName of cfg.fallbackModels) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model: modelName,
        contents: params.userContent,
        config: {
          systemInstruction: params.systemInstruction,
        },
      });

      async function* textGenerator() {
        for await (const chunk of responseStream) {
          if (chunk.text) {
            yield chunk.text;
          }
        }
      }

      return { stream: textGenerator(), model: modelName };
    } catch (err) {
      lastError = err;
      if (isQuotaError(err)) {
        // Never retry in a tight loop or hammer fallback models on quota errors
        throw err;
      }
      if (!isModelUnavailableError(err)) {
        throw err;
      }
    }
  }

  throw lastError ?? new Error("No available Gemini model.");
}

/**
 * Non-streaming JSON generation for Admin AI Question Drafting.
 */
export async function generateGeminiJson(params: {
  prompt: string;
}): Promise<{ text: string; model: string }> {
  const cfg = getServerAiConfig();
  if (!cfg.apiKey) {
    throw new Error("GEMINI_API_KEY_MISSING");
  }

  const ai = new GoogleGenAI({ apiKey: cfg.apiKey });
  let lastError: unknown = null;

  for (const modelName of cfg.fallbackModels) {
    try {
      const res = await ai.models.generateContent({
        model: modelName,
        contents: params.prompt,
        config: {
          responseMimeType: "application/json",
        },
      });
      return { text: res.text ?? "{}", model: modelName };
    } catch (err) {
      lastError = err;
      if (isQuotaError(err)) throw err;
      if (!isModelUnavailableError(err)) throw err;
    }
  }

  throw lastError ?? new Error("No available Gemini model.");
}
