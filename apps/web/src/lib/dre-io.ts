import * as XLSX from "xlsx";
import type { CanonicalDreCategoryId, DreLineDraft } from "@/lib/dre-schema";

export function parseLocalizedNumber(input: unknown): number {
  if (typeof input === "number" && Number.isFinite(input)) {
    return input;
  }

  const raw = String(input ?? "").trim();
  if (!raw) return 0;

  const isParenNegative = /^\(.*\)$/.test(raw);
  const cleaned = raw
    .replace(/[R$\s]/gi, "")
    .replace(/[()]/g, "");

  // Handle Brazilian format (1.234,56) vs US format (1,234.56)
  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  let normalized = cleaned;

  if (lastComma > lastDot) {
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (lastDot > lastComma) {
    normalized = cleaned.replace(/,/g, "");
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) return 0;
  return isParenNegative ? -Math.abs(num) : num;
}

function suggestCategory(accountName: string): CanonicalDreCategoryId | "" {
  const lower = accountName.toLowerCase();
  if (/(receita bruta|faturamento|vendas brutas|gross revenue)/.test(lower)) return "gross_revenue";
  if (/(dedu|imposto sobre venda|devolu|icms|pis|cofins|iss)/.test(lower)) return "deductions_taxes";
  if (/(cmv|cpv|csp|custo da mercadoria|custo dos servi|cogs)/.test(lower)) return "cogs";
  if (/(folha|sal[áa]rio|pr[óo]-labore|encargo|payroll)/.test(lower)) return "payroll";
  if (/(marketing|comercial|publicidade|an[úu]ncio|sales)/.test(lower)) return "marketing_sales";
  if (/(deprecia|amortiza)/.test(lower)) return "depreciation_amortization";
  if (/(financeir|juros|tarifa banc|rendimento)/.test(lower)) return "financial_result";
  if (/(irpj|csll|imposto de renda|income tax)/.test(lower)) return "income_taxes";
  if (/(aluguel|energia|administrativ|software|despesa|opex)/.test(lower))
    return "operating_expenses";
  if (/(total|subtotal|lucro bruto|ebitda|resultado l[íi]quido)/.test(lower)) return "ignore";
  return "";
}

export async function parseDreFile(file: File, fallbackPeriod: string): Promise<DreLineDraft[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return [];

  const sheet = workbook.Sheets[sheetName];
  if (!sheet) return [];

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  const lines: DreLineDraft[] = [];

  rows.forEach((row, index) => {
    const account = String(
      row.account ?? row.ACCOUNT ?? row.conta ?? row.CONTA ?? row.description ?? "",
    ).trim();
    if (!account) return;

    const amountRaw = row.amount ?? row.AMOUNT ?? row.valor ?? row.VALOR ?? row.value ?? 0;
    const period =
      String(row.period ?? row.PERIOD ?? row.periodo ?? row.PERIODO ?? fallbackPeriod).trim() ||
      fallbackPeriod;

    lines.push({
      id: `line-${Date.now()}-${index}`,
      rawAccountName: account,
      amount: parseLocalizedNumber(amountRaw),
      category: suggestCategory(account),
      periodLabel: period,
    });
  });

  return lines;
}

export function downloadDreTemplateCsv() {
  const csv = [
    "account,amount,period",
    "Receita Bruta de Vendas,250000,2026-11",
    "Deduções e Impostos sobre Vendas,-32000,2026-11",
    "CMV,-110000,2026-11",
    "Folha de Pagamento,-38000,2026-11",
    "Marketing e Vendas,-14000,2026-11",
    "Despesas Administrativas,-19000,2026-11",
    "Resultado Financeiro,-4500,2026-11",
    "IRPJ/CSLL,-7200,2026-11",
  ].join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "dre-template.csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
