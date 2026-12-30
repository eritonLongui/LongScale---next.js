import type { IndicatorResult } from "@longscale/financial-engine";
import type { CompanyRecord } from "@/lib/companies-store";

export interface InvestigationNote {
  id: string;
  companyId: string;
  noteType: "hypothesis" | "question" | "finding";
  content: string;
  createdAt: string;
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelUsed?: string;
  createdAt: string;
}

/**
 * Builds a minimal, PII-stripped system prompt for Gemini.
 * Never includes emails, IDs, or unnecessary personal identifiers.
 */
export function buildAssistantSystemPrompt(params: {
  company: CompanyRecord;
  focusIndicator: string;
  indicators: IndicatorResult[];
  notes: InvestigationNote[];
}): string {
  const { company, focusIndicator, indicators, notes } = params;

  const indicatorSummary =
    indicators.length > 0
      ? indicators
          .map((i) => {
            const val =
              i.value === null
                ? `N/A (missing: ${i.missingInputs.join(", ") || "input"})`
                : i.unit === "pct"
                  ? `${i.value.toFixed(2)}%`
                  : `R$ ${i.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`;
            return `- ${i.label}: ${val}`;
          })
          .join("\n")
      : "- No structured DRE indicators calculated yet.";

  const noteSummary =
    notes.length > 0
      ? notes.map((n) => `- [${n.noteType.toUpperCase()}] ${n.content}`).join("\n")
      : "- No investigation notes recorded yet.";

  return [
    "You are an internal financial consulting assistant supporting a human consultant.",
    "STRICT RULES:",
    "1. Present all recommendations strictly as HYPOTHESES, never proven facts.",
    "2. Cite the specific data points below that motivate each hypothesis.",
    "3. Explicitly state when information is missing to confirm or refute a hypothesis.",
    "4. Suggest practical questions the consultant can ask the business owner.",
    "5. Never invent financial numbers or pretend to modify the DRE.",
    "6. Always respond in Brazilian Portuguese (pt-BR).",
    "",
    `Focus area: ${focusIndicator}`,
    `Company context: segment=${company.segment}; business_model=${company.businessModel || "unspecified"}; team_size=${company.teamSize ?? "unspecified"}; revenue=${company.reportedRevenue ?? "unspecified"} (${company.revenuePeriod})`,
    company.operationNotes ? `Operational notes: ${company.operationNotes}` : "",
    "",
    "Deterministic financial indicators:",
    indicatorSummary,
    "",
    "Consultant investigation notes:",
    noteSummary,
  ]
    .filter(Boolean)
    .join("\n");
}
