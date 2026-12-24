"use client";

import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const result = await signIn(email.trim(), password);
    if (result.error) {
      setError(result.error);
    }
    setSubmitting(false);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#ECECE7] px-4 py-12">
      <div className="w-full max-w-md rounded-[24px] bg-white p-8 shadow-[0_14px_40px_rgba(0,0,0,0.06)]">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#5B21B6] text-sm font-bold text-white">
            LS
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[#111111]">LongScale</h1>
            <p className="text-xs text-[#6B7280]">Internal Financial Advisory</p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold tracking-tight text-[#111111]">Sign in</h2>
        <p className="mt-1 text-xs text-[#6B7280]">
          Access is restricted to the authorized consultant account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[#111111]">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="consultant@example.com"
              className="w-full rounded-full border border-[#ECECE7] bg-[#F4F4F0] px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#5B21B6] focus:bg-white"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-[#111111]">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-full border border-[#ECECE7] bg-[#F4F4F0] px-4 py-2.5 text-sm text-[#111111] outline-none transition focus:border-[#5B21B6] focus:bg-white"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#5B21B6] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(91,33,182,0.28)] transition hover:bg-[#4C1D95] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
