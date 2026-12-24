import type { Env } from "./types.js";

export interface AuthResult {
  ok: boolean;
  userId?: string;
  error?: string;
}

export async function verifyConsultantAuth(
  request: Request,
  env: Env,
): Promise<AuthResult> {
  const authHeader = request.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return { ok: false, error: "Missing Bearer authorization token." };
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return { ok: false, error: "Empty authorization token." };
  }

  if (!env.SUPABASE_URL) {
    return { ok: false, error: "Gateway auth is not configured (missing SUPABASE_URL)." };
  }

  try {
    const response = await fetch(`${env.SUPABASE_URL.replace(/\/$/, "")}/auth/v1/user`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(env.SUPABASE_ANON_KEY ? { apikey: env.SUPABASE_ANON_KEY } : {}),
      },
    });

    if (!response.ok) {
      return { ok: false, error: "Invalid or expired session token." };
    }

    const user = (await response.json()) as { id?: string };
    if (!user.id) {
      return { ok: false, error: "Unable to resolve authenticated user." };
    }

    return { ok: true, userId: user.id };
  } catch {
    return { ok: false, error: "Authentication service unavailable." };
  }
}
