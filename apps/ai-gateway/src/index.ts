export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_PRIMARY_MODEL?: string;
  GEMINI_FALLBACK_MODELS?: string;
  SUPABASE_URL?: string;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({
        status: "ok",
        service: "longscale-ai-gateway",
        primaryModel: env.GEMINI_PRIMARY_MODEL ?? "unconfigured",
      });
    }

    return Response.json(
      { error: "Not implemented yet. AI Gateway routes will be built in Stage 07." },
      { status: 501 },
    );
  },
};

export default worker;
