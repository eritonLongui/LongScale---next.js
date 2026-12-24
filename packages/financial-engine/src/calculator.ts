import type {
  DreCategory,
  DreLineInput,
  FinancialAnalysisResult,
  IndicatorResult,
  SourceReference,
} from "./types.js";

export const ENGINE_VERSION = "0.1.0";

const ALL_CATEGORIES: DreCategory[] = [
  "gross_revenue",
  "deductions_taxes",
  "cogs",
  "operating_expenses",
  "payroll",
  "marketing_sales",
  "depreciation_amortization",
  "financial_result",
  "income_taxes",
  "ignore",
];

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function collectSources(lines: DreLineInput[], categories: DreCategory[]): SourceReference[] {
  const allowed = new Set(categories);
  return lines
    .filter((line) => allowed.has(line.category))
    .map((line) => ({
      lineId: line.id,
      accountName: line.accountName,
      category: line.category,
      amount: line.amount,
    }));
}

function safeMarginPct(numerator: number | null, denominator: number | null): number | null {
  if (numerator === null || denominator === null || denominator <= 0) {
    return null;
  }
  return round2((numerator / denominator) * 100);
}

export function calculateFinancialIndicators(lines: DreLineInput[]): FinancialAnalysisResult {
  const totals: Record<DreCategory, number> = {
    gross_revenue: 0,
    deductions_taxes: 0,
    cogs: 0,
    operating_expenses: 0,
    payroll: 0,
    marketing_sales: 0,
    depreciation_amortization: 0,
    financial_result: 0,
    income_taxes: 0,
    ignore: 0,
  };

  const hasCategory = new Set<DreCategory>();

  for (const line of lines) {
    if (!ALL_CATEGORIES.includes(line.category)) continue;
    totals[line.category] += line.amount;
    hasCategory.add(line.category);
  }

  const hasGrossRevenue = hasCategory.has("gross_revenue");
  const netRevenue = hasGrossRevenue
    ? round2(totals.gross_revenue + totals.deductions_taxes)
    : null;

  const grossProfit = netRevenue !== null ? round2(netRevenue + totals.cogs) : null;

  const ebitda =
    grossProfit !== null
      ? round2(grossProfit + totals.payroll + totals.marketing_sales + totals.operating_expenses)
      : null;

  const netProfit =
    ebitda !== null
      ? round2(
          ebitda +
            totals.depreciation_amortization +
            totals.financial_result +
            totals.income_taxes,
        )
      : null;

  const payrollAbs = Math.abs(totals.payroll);

  const missingRevenue = hasGrossRevenue ? [] : ["gross_revenue"];

  const indicators: IndicatorResult[] = [
    {
      id: "net_revenue",
      label: "Net Revenue",
      unit: "BRL",
      value: netRevenue,
      formula: "gross_revenue + deductions_taxes",
      missingInputs: missingRevenue,
      sources: collectSources(lines, ["gross_revenue", "deductions_taxes"]),
    },
    {
      id: "gross_profit",
      label: "Gross Profit",
      unit: "BRL",
      value: grossProfit,
      formula: "net_revenue + cogs",
      missingInputs: hasGrossRevenue
        ? hasCategory.has("cogs")
          ? []
          : ["cogs"]
        : ["gross_revenue"],
      sources: collectSources(lines, ["gross_revenue", "deductions_taxes", "cogs"]),
    },
    {
      id: "gross_margin_pct",
      label: "Gross Margin",
      unit: "pct",
      value: safeMarginPct(grossProfit, netRevenue),
      formula: "(gross_profit / net_revenue) * 100",
      missingInputs:
        netRevenue === null
          ? ["gross_revenue"]
          : netRevenue <= 0
            ? ["positive_net_revenue"]
            : [],
      sources: collectSources(lines, ["gross_revenue", "deductions_taxes", "cogs"]),
    },
    {
      id: "ebitda",
      label: "EBITDA",
      unit: "BRL",
      value: ebitda,
      formula: "gross_profit + payroll + marketing_sales + operating_expenses",
      missingInputs: missingRevenue,
      sources: collectSources(lines, [
        "gross_revenue",
        "deductions_taxes",
        "cogs",
        "payroll",
        "marketing_sales",
        "operating_expenses",
      ]),
    },
    {
      id: "ebitda_margin_pct",
      label: "EBITDA Margin",
      unit: "pct",
      value: safeMarginPct(ebitda, netRevenue),
      formula: "(ebitda / net_revenue) * 100",
      missingInputs:
        netRevenue === null
          ? ["gross_revenue"]
          : netRevenue <= 0
            ? ["positive_net_revenue"]
            : [],
      sources: collectSources(lines, [
        "gross_revenue",
        "deductions_taxes",
        "cogs",
        "payroll",
        "marketing_sales",
        "operating_expenses",
      ]),
    },
    {
      id: "net_profit",
      label: "Net Profit",
      unit: "BRL",
      value: netProfit,
      formula: "ebitda + depreciation_amortization + financial_result + income_taxes",
      missingInputs: missingRevenue,
      sources: lines
        .filter((l) => l.category !== "ignore")
        .map((l) => ({
          lineId: l.id,
          accountName: l.accountName,
          category: l.category,
          amount: l.amount,
        })),
    },
    {
      id: "net_margin_pct",
      label: "Net Margin",
      unit: "pct",
      value: safeMarginPct(netProfit, netRevenue),
      formula: "(net_profit / net_revenue) * 100",
      missingInputs:
        netRevenue === null
          ? ["gross_revenue"]
          : netRevenue <= 0
            ? ["positive_net_revenue"]
            : [],
      sources: lines
        .filter((l) => l.category !== "ignore")
        .map((l) => ({
          lineId: l.id,
          accountName: l.accountName,
          category: l.category,
          amount: l.amount,
        })),
    },
    {
      id: "payroll_share_pct",
      label: "Payroll Share",
      unit: "pct",
      value: hasCategory.has("payroll") ? safeMarginPct(payrollAbs, netRevenue) : null,
      formula: "(abs(payroll) / net_revenue) * 100",
      missingInputs: [
        ...missingRevenue,
        ...(hasCategory.has("payroll") ? [] : ["payroll"]),
        ...(netRevenue !== null && netRevenue <= 0 ? ["positive_net_revenue"] : []),
      ],
      sources: collectSources(lines, ["gross_revenue", "deductions_taxes", "payroll"]),
    },
  ];

  return {
    engineVersion: ENGINE_VERSION,
    totalsByCategory: totals,
    indicators,
  };
}
