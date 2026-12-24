import { getEngineStatus } from "@longscale/financial-engine";

export default function HomePage() {
  const status = getEngineStatus();

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col items-start justify-center gap-4 px-6 py-16">
      <span className="rounded-full bg-[#5B21B6] px-4 py-1 text-xs font-medium text-white">
        Stage 01 Ready
      </span>
      <h1 className="text-4xl font-semibold tracking-tight text-[#111111]">
        LongScale Financial Consulting Assistant
      </h1>
      <p className="text-base text-[#6B7280]">
        Monorepo scaffolded with Next.js static export, Cloudflare AI Gateway worker, and{" "}
        <code>{status.packageName}</code> v{status.version}.
      </p>
    </main>
  );
}
