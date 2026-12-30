"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Plus, Send, ShieldAlert, Sparkles } from "lucide-react";
import { calculateFinancialIndicators, type DreLineInput } from "@longscale/financial-engine";
import type { CompanyRecord } from "@/lib/companies-store";
import type { DreSavedPeriod } from "@/lib/dre-schema";
import {
  buildAssistantSystemPrompt,
  type AssistantMessage,
  type InvestigationNote,
} from "@/lib/assistant-context";

interface AssistantViewProps {
  companies: CompanyRecord[];
  savedDrePeriods: DreSavedPeriod[];
  accessToken?: string | null;
  onNotify: (message: string) => void;
}

const FOCUS_OPTIONS = [
  "Análise Geral da Empresa",
  "Margem Bruta",
  "Margem EBITDA",
  "Peso da Folha",
  "Custos Operacionais",
];

export function AssistantView({
  companies,
  savedDrePeriods,
  accessToken,
  onNotify,
}: AssistantViewProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(companies[0]?.id ?? "");
  const [focus, setFocus] = useState(FOCUS_OPTIONS[0]!);
  const [promptInput, setPromptInput] = useState("");
  const [sending, setSending] = useState(false);

  const [messagesByCompany, setMessagesByCompany] = useState<Record<string, AssistantMessage[]>>(
    {},
  );
  const [notesByCompany, setNotesByCompany] = useState<Record<string, InvestigationNote[]>>({});
  const [noteInput, setNoteInput] = useState("");
  const [noteType, setNoteType] = useState<InvestigationNote["noteType"]>("finding");

  const company = companies.find((c) => c.id === selectedCompanyId) ?? companies[0];
  const messages = company ? (messagesByCompany[company.id] ?? []) : [];
  const notes = company ? (notesByCompany[company.id] ?? []) : [];

  const indicators = useMemo(() => {
    if (!company) return [];
    const latest = savedDrePeriods.find((p) => p.companyId === company.id);
    if (!latest) return [];
    const engineLines: DreLineInput[] = latest.lines
      .filter((l) => l.category !== "")
      .map((l) => ({
        id: l.id,
        accountName: l.rawAccountName,
        category: l.category as DreLineInput["category"],
        amount: l.amount,
      }));
    return calculateFinancialIndicators(engineLines).indicators;
  }, [company, savedDrePeriods]);

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (!company || !promptInput.trim()) return;

    const userText = promptInput.trim();
    const userMsg: AssistantMessage = {
      id: `m-${Date.now()}`,
      role: "user",
      content: userText,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessagesByCompany((prev) => ({ ...prev, [company.id]: nextHistory }));
    setPromptInput("");
    setSending(true);

    const systemPrompt = buildAssistantSystemPrompt({
      company,
      focusIndicator: focus,
      indicators,
      notes,
    });

    const gatewayUrl = process.env.NEXT_PUBLIC_AI_GATEWAY_URL;

    try {
      if (gatewayUrl && accessToken) {
        const response = await fetch(`${gatewayUrl.replace(/\/$/, "")}/v1/chat`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            systemPrompt,
            messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          }),
        });

        const data = (await response.json()) as { reply?: string; model?: string; error?: string };
        if (!response.ok || !data.reply) {
          throw new Error(data.error ?? "AI gateway returned an error.");
        }

        const assistantMsg: AssistantMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          modelUsed: data.model,
          createdAt: new Date().toISOString(),
        };
        setMessagesByCompany((prev) => ({
          ...prev,
          [company.id]: [...nextHistory, assistantMsg],
        }));
      } else {
        // Preview mode response clearly labeled as mock hypothesis
        const mockReply: AssistantMessage = {
          id: `a-${Date.now()}`,
          role: "assistant",
          modelUsed: "preview-mock",
          createdAt: new Date().toISOString(),
          content: [
            `[HYPOTHESIS — Preview Mode] Focusing on "${focus}" for ${company.name} (${company.segment}):`,
            indicators.length > 0
              ? `Based on ${indicators.length} calculated DRE indicators, validate whether recent margin movements come from pricing mix or direct cost inflation.`
              : `No structured DRE period is saved yet for ${company.name}. Import a DRE in the DRE tab to ground hypotheses in real indicators.`,
            `Suggested question for the owner: "Which product or service line had the highest cost increase over the last 90 days?"`,
            notes.length > 0
              ? `Incorporated ${notes.length} recorded investigation note(s) into context.`
              : `Tip: log findings on the right panel to enrich the next AI turn.`,
          ].join("\n\n"),
        };
        setMessagesByCompany((prev) => ({
          ...prev,
          [company.id]: [...nextHistory, mockReply],
        }));
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Failed to reach AI gateway.");
    } finally {
      setSending(false);
    }
  };

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    if (!company || !noteInput.trim()) return;
    const note: InvestigationNote = {
      id: `n-${Date.now()}`,
      companyId: company.id,
      noteType,
      content: noteInput.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setNotesByCompany((prev) => ({
      ...prev,
      [company.id]: [note, ...(prev[company.id] ?? [])],
    }));
    setNoteInput("");
    onNotify("Investigation note added to company context.");
  };

  if (!company) {
    return (
      <section className="mt-8 rounded-[24px] bg-white p-8 text-sm text-[#6B7280]">
        Create a company first to start an AI-assisted investigation.
      </section>
    );
  }

  return (
    <section className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Main Chat Panel (~2/3) */}
      <article className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)] lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECECE7] pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              aria-label="Select company"
              className="rounded-full bg-[#F4F4F0] px-3.5 py-1.5 text-xs font-medium text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              aria-label="Select investigation focus"
              className="rounded-full bg-[#F3EFFF] px-3.5 py-1.5 text-xs font-medium text-[#5B21B6] outline-none focus:ring-2 focus:ring-[#5B21B6]"
            >
              {FOCUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* External AI Privacy Notice */}
        <div className="mt-3 flex items-start gap-2 rounded-2xl bg-[#F4F4F0] px-3.5 py-2.5 text-[11px] text-[#6B7280]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B21B6]" />
          <span>
            Um contexto mínimo e anonimizado (segmento, indicadores e notas) é enviado ao Gemini via
            Cloudflare AI Gateway. As respostas são <strong>apenas hipóteses</strong> e nunca
            alteram a DRE automaticamente.
          </span>
        </div>

        {/* Messages */}
        <div className="mt-4 flex min-h-[280px] flex-1 flex-col gap-3 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-[#ECECE7] p-8 text-center">
              <Sparkles className="h-6 w-6 text-[#5B21B6]" />
              <p className="mt-2 text-sm font-semibold text-[#111111]">
                Pergunte sobre {company.name}
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#6B7280]">
                Solicite hipóteses de margem, direcionadores de custo para investigar ou perguntas
                para o empresário.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "self-end bg-[#5B21B6] text-white"
                    : "self-start bg-[#F4F4F0] text-[#111111]"
                }`}
              >
                {msg.content}
                {msg.modelUsed && (
                  <p className="mt-1.5 text-[10px] font-medium text-[#6B7280]">
                    model: {msg.modelUsed}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Composer */}
        <form onSubmit={(e) => void handleSend(e)} className="mt-4 flex items-center gap-2">
          <input
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder={`Faça uma pergunta sobre ${focus.toLowerCase()}...`}
            className="flex-1 rounded-full bg-[#F4F4F0] px-4 py-2.5 text-xs text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
          />
          <button
            type="submit"
            disabled={sending || !promptInput.trim()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#4C1D95] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {sending ? "Analisando..." : "Enviar"}
          </button>
        </form>
      </article>

      {/* Investigation Notes Panel (~1/3) */}
      <article className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h2 className="text-base font-semibold text-[#111111]">Notas de Investigação</h2>
        <p className="mt-0.5 text-xs text-[#6B7280]">
          Os achados registrados aqui são incluídos automaticamente nas próximas perguntas à IA.
        </p>

        <form onSubmit={handleAddNote} className="mt-4 space-y-2">
          <select
            value={noteType}
            onChange={(e) => setNoteType(e.target.value as InvestigationNote["noteType"])}
            aria-label="Note type"
            className="w-full rounded-full bg-[#F4F4F0] px-3.5 py-2 text-xs font-medium text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
          >
            <option value="finding">Achado do Cliente</option>
            <option value="hypothesis">Hipótese</option>
            <option value="question">Pergunta em Aberto</option>
          </select>

          <textarea
            rows={3}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Registre novas informações obtidas com o cliente..."
            className="w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-xs text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
          />

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2a2a2a]"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar ao Contexto
          </button>
        </form>

        <div className="mt-5 space-y-2.5 overflow-y-auto">
          {notes.length === 0 ? (
            <p className="text-xs text-[#6B7280]">Nenhuma nota registrada para {company.name}.</p>
          ) : (
            notes.map((note) => (
              <div key={note.id} className="rounded-2xl bg-[#F9F9F6] p-3 text-xs">
                <div className="mb-1 flex items-center justify-between">
                  <span className="rounded-full bg-[#F3EFFF] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#5B21B6]">
                    {note.noteType}
                  </span>
                  <span className="text-[10px] text-[#6B7280]">{note.createdAt}</span>
                </div>
                <p className="text-[#111111]">{note.content}</p>
              </div>
            ))
          )}
        </div>
      </article>
    </section>
  );
}
