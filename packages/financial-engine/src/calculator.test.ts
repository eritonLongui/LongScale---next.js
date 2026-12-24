import { describe, expect, it } from "vitest";
import { calculateFinancialIndicators } from "./calculator.js";
import type { DreLineInput } from "./types.js";

const SAMPLE_DRE: DreLineInput[] = [
  { id: "1", accountName: "Receita Bruta", category: "gross_revenue", amount: 250000 },
  { id: "2", accountName: "Impostos s/ Vendas", category: "deductions_taxes", amount: -32000 },
  { id: "3", accountName: "CMV", category: "cogs", amount: -110000 },
  { id: "4", accountName: "Folha de Pagamento", category: "payroll", amount: -38000 },
  { id: "5", accountName: "Marketing", category: "marketing_sales", amount: -14000 },
  { id: "6", accountName: "Despesas Admin", category: "operating_expenses", amount: -19000 },
  { id: "7", accountName: "Depreciação", category: "depreciation_amortization", amount: -3000 },
  { id: "8", accountName: "Resultado Financeiro", category: "financial_result", amount: -4500 },
  { id: "9", accountName: "IRPJ/CSLL", category: "income_taxes", amount: -7200 },
  { id: "10", accountName: "Subtotal Ignorado", category: "ignore", amount: 999999 },
];

describe("calculateFinancialIndicators", () => {
  it("computes core profitability metrics deterministically and ignores subtotal rows", () => {
    const result = calculateFinancialIndicators(SAMPLE_DRE);
    const byId = new Map(result.indicators.map((i) => [i.id, i]));

    expect(byId.get("net_revenue")?.value).toBe(218000);
    expect(byId.get("gross_profit")?.value).toBe(108000);
    expect(byId.get("gross_margin_pct")?.value).toBe(49.54);
    expect(byId.get("ebitda")?.value).toBe(37000);
    expect(byId.get("ebitda_margin_pct")?.value).toBe(16.97);
    expect(byId.get("net_profit")?.value).toBe(22300);
    expect(byId.get("net_margin_pct")?.value).toBe(10.23);
    expect(byId.get("payroll_share_pct")?.value).toBe(17.43);
  });

  it("returns provenance source lines for each indicator", () => {
    const result = calculateFinancialIndicators(SAMPLE_DRE);
    const grossProfit = result.indicators.find((i) => i.id === "gross_profit");
    expect(grossProfit?.sources.map((s) => s.lineId)).toEqual(["1", "2", "3"]);
  });

  it("handles missing gross revenue gracefully", () => {
    const result = calculateFinancialIndicators([
      { id: "1", accountName: "CMV", category: "cogs", amount: -10000 },
    ]);
    const netRev = result.indicators.find((i) => i.id === "net_revenue");
    expect(netRev?.value).toBeNull();
    expect(netRev?.missingInputs).toContain("gross_revenue");
  });

  it("avoids division by zero when net revenue is zero or negative", () => {
    const result = calculateFinancialIndicators([
      { id: "1", accountName: "Receita", category: "gross_revenue", amount: 1000 },
      { id: "2", accountName: "Deduções", category: "deductions_taxes", amount: -1000 },
    ]);
    const grossMargin = result.indicators.find((i) => i.id === "gross_margin_pct");
    expect(grossMargin?.value).toBeNull();
    expect(grossMargin?.missingInputs).toContain("positive_net_revenue");
  });
});
