export interface Env {
  GEMINI_API_KEY?: string;
  GEMINI_PRIMARY_MODEL?: string;
  GEMINI_FALLBACK_MODELS?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  ALLOWED_ORIGIN?: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequestPayload {
  systemPrompt?: string;
  messages: ChatMessage[];
}

export interface GatewayLogEntry {
  provider: "gemini";
  model: string;
  status: number | "timeout" | "network_error";
  latencyMs: number;
  fallbackAttempt: number;
  promptTokens?: number;
  outputTokens?: number;
}
