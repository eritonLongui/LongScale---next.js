import type { ChatRequestPayload, Env, GatewayLogEntry } from "./types.js";

const DEFAULT_TIMEOUT_MS = 20_000;

export function buildModelChain(env: Pick<Env, "GEMINI_PRIMARY_MODEL" | "GEMINI_FALLBACK_MODELS">): string[] {
  const primary = (env.GEMINI_PRIMARY_MODEL ?? "gemini-2.5-flash").trim();
  const fallbacks = (env.GEMINI_FALLBACK_MODELS ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

  return Array.from(new Set([primary, ...fallbacks].filter(Boolean)));
}

/**
 * Only transient failures may trigger fallback across Gemini free-tier models.
 * Validation (400), Auth (401/403), and policy/safety blocks must NOT fallback.
 */
export function isTransientStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

export interface GeminiCallSuccess {
  ok: true;
  model: string;
  text: string;
  usage?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
  };
  logs: GatewayLogEntry[];
}

export interface GeminiCallFailure {
  ok: false;
  status: number;
  error: string;
  logs: GatewayLogEntry[];
}

export async function callGeminiWithFallback(
  payload: ChatRequestPayload,
  env: Env,
  fetchImpl: typeof fetch = fetch,
): Promise<GeminiCallSuccess | GeminiCallFailure> {
  if (!env.GEMINI_API_KEY) {
    return {
      ok: false,
      status: 500,
      error: "GEMINI_API_KEY secret is not configured.",
      logs: [],
    };
  }

  const models = buildModelChain(env);
  const logs: GatewayLogEntry[] = [];

  const body = JSON.stringify({
    ...(payload.systemPrompt
      ? { systemInstruction: { parts: [{ text: payload.systemPrompt }] } }
      : {}),
    contents: payload.messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 1024,
    },
  });

  for (let i = 0; i < models.length; i++) {
    const model = models[i]!;
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), DEFAULT_TIMEOUT_MS);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

      const response = await fetchImpl(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: controller.signal,
      });

      const latencyMs = Date.now() - startedAt;

      if (!response.ok) {
        logs.push({
          provider: "gemini",
          model,
          status: response.status,
          latencyMs,
          fallbackAttempt: i,
        });

        if (isTransientStatus(response.status) && i < models.length - 1) {
          continue;
        }

        return {
          ok: false,
          status: response.status,
          error: `Gemini request failed with status ${response.status}.`,
          logs,
        };
      }

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
        usageMetadata?: {
          promptTokenCount?: number;
          candidatesTokenCount?: number;
        };
      };

      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() ?? "";

      logs.push({
        provider: "gemini",
        model,
        status: response.status,
        latencyMs,
        fallbackAttempt: i,
        promptTokens: data.usageMetadata?.promptTokenCount,
        outputTokens: data.usageMetadata?.candidatesTokenCount,
      });

      return {
        ok: true,
        model,
        text,
        usage: data.usageMetadata,
        logs,
      };
    } catch (err) {
      const latencyMs = Date.now() - startedAt;
      const isTimeout = err instanceof Error && err.name === "AbortError";

      logs.push({
        provider: "gemini",
        model,
        status: isTimeout ? "timeout" : "network_error",
        latencyMs,
        fallbackAttempt: i,
      });

      if (i < models.length - 1) {
        continue;
      }

      return {
        ok: false,
        status: 504,
        error: isTimeout ? "Gemini request timed out." : "Network error reaching Gemini API.",
        logs,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return {
    ok: false,
    status: 503,
    error: "No Gemini models available.",
    logs,
  };
}
