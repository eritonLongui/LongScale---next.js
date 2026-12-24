export type DreCategory =
  | "gross_revenue"
  | "deductions_taxes"
  | "cogs"
  | "operating_expenses"
  | "payroll"
  | "marketing_sales"
  | "depreciation_amortization"
  | "financial_result"
  | "income_taxes"
  | "ignore";

export interface DreLineInput {
  id: string;
  accountName: string;
  category: DreCategory;
  amount: number;
}

export interface SourceReference {
  lineId: string;
  accountName: string;
  category: DreCategory;
  amount: number;
}

export type IndicatorId =
  | "net_revenue"
  | "gross_profit"
  | "gross_margin_pct"
  | "ebitda"
  | "ebitda_margin_pct"
  | "net_profit"
  | "net_margin_pct"
  | "payroll_share_pct";

export interface IndicatorResult {
  id: IndicatorId;
  label: string;
  unit: "BRL" | "pct";
  value: number | null;
  formula: string;
  missingInputs: string[];
  sources: SourceReference[];
}

export interface FinancialAnalysisResult {
  engineVersion: string;
  totalsByCategory: Record<DreCategory, number>;
  indicators: IndicatorResult[];
}
