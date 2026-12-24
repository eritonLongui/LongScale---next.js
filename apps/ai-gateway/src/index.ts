import { verifyConsultantAuth } from "./auth.js";
import { buildModelChain, callGeminiWithFallback } from "./gemini.js";
import type { ChatRequestPayload, Env } from "./types.js";

const MAX_BODY_BYTES = 32_000;

function corsHeaders(env: Env): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN ?? "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}

function jsonResponse(body: unknown, status: number, env: Env): Response {
  return Response.json(body, { status, headers: corsHeaders(env) });
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return jsonResponse(
        {
          status: "ok",
          service: "longscale-ai-gateway",
          models: buildModelChain(env),
        },
        200,
        env,
      );
    }

    if (url.pathname === "/v1/chat" && request.method === "POST") {
      const auth = await verifyConsultantAuth(request, env);
      if (!auth.ok) {
        return jsonResponse({ error: auth.error ?? "Unauthorized" }, 401, env);
      }

      const contentLength = Number(request.headers.get("Content-Length") ?? "0");
      if (contentLength > MAX_BODY_BYTES) {
        return jsonResponse({ error: "Payload exceeds maximum allowed size." }, 413, env);
      }

      let rawBody: string;
      try {
        rawBody = await request.text();
      } catch {
        return jsonResponse({ error: "Unable to read request body." }, 400, env);
      }

      if (rawBody.length > MAX_BODY_BYTES) {
        return jsonResponse({ error: "Payload exceeds maximum allowed size." }, 413, env);
      }

      let payload: ChatRequestPayload;
      try {
        payload = JSON.parse(rawBody) as ChatRequestPayload;
      } catch {
        return jsonResponse({ error: "Invalid JSON payload." }, 400, env);
      }

      if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
        return jsonResponse({ error: "messages must be a non-empty array." }, 400, env);
      }

      const result = await callGeminiWithFallback(payload, env);

      // Sanitized technical log only — never log full financial content.
      console.log(JSON.stringify({ event: "ai_gateway_call", userId: auth.userId, logs: result.logs }));

      if (!result.ok) {
        return jsonResponse({ error: result.error, logs: result.logs }, result.status, env);
      }

      return jsonResponse(
        {
          model: result.model,
          reply: result.text,
          usage: result.usage,
        },
        200,
        env,
      );
    }

    return jsonResponse({ error: "Not found." }, 404, env);
  },
};

export default worker;
