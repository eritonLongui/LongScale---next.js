export type CanonicalDreCategoryId =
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

export interface CanonicalDreCategory {
  id: CanonicalDreCategoryId;
  label: string;
  group: "revenue" | "cost" | "expense" | "financial" | "tax" | "meta";
  expectedSign: "positive" | "negative" | "either";
}

export const CANONICAL_DRE_CATEGORIES: CanonicalDreCategory[] = [
  { id: "gross_revenue", label: "Receita Bruta", group: "revenue", expectedSign: "positive" },
  {
    id: "deductions_taxes",
    label: "Deduções e Impostos sobre Vendas",
    group: "revenue",
    expectedSign: "negative",
  },
  { id: "cogs", label: "CMV / CPV / CSP", group: "cost", expectedSign: "negative" },
  { id: "payroll", label: "Folha e Encargos", group: "expense", expectedSign: "negative" },
  {
    id: "marketing_sales",
    label: "Marketing e Vendas",
    group: "expense",
    expectedSign: "negative",
  },
  {
    id: "operating_expenses",
    label: "Despesas Operacionais Gerais",
    group: "expense",
    expectedSign: "negative",
  },
  {
    id: "depreciation_amortization",
    label: "Depreciação e Amortização",
    group: "expense",
    expectedSign: "negative",
  },
  {
    id: "financial_result",
    label: "Resultado Financeiro (Líquido)",
    group: "financial",
    expectedSign: "either",
  },
  { id: "income_taxes", label: "Impostos sobre o Lucro (IRPJ/CSLL)", group: "tax", expectedSign: "negative" },
  { id: "ignore", label: "Ignorar / Subtotal", group: "meta", expectedSign: "either" },
];

export interface DreLineDraft {
  id: string;
  rawAccountName: string;
  amount: number;
  category: CanonicalDreCategoryId | "";
  periodLabel: string;
}

export interface DreValidationIssue {
  severity: "warning" | "error";
  code: "unmapped" | "missing_revenue" | "sign_mismatch" | "duplicate_period";
  message: string;
  lineId?: string;
}

export interface DreSavedPeriod {
  id: string;
  companyId: string;
  periodLabel: string;
  lines: DreLineDraft[];
  savedAt: string;
}

export function validateDreDraft(
  lines: DreLineDraft[],
  existingPeriods: string[],
): DreValidationIssue[] {
  const issues: DreValidationIssue[] = [];
  const categoryById = new Map(CANONICAL_DRE_CATEGORIES.map((c) => [c.id, c]));

  const hasRevenue = lines.some((l) => l.category === "gross_revenue");
  if (!hasRevenue) {
    issues.push({
      severity: "error",
      code: "missing_revenue",
      message: "No line is mapped to Gross Revenue.",
    });
  }

  const periods = new Set(lines.map((l) => l.periodLabel).filter(Boolean));
  for (const period of periods) {
    if (existingPeriods.includes(period)) {
      issues.push({
        severity: "warning",
        code: "duplicate_period",
        message: `Period "${period}" already exists for this company.`,
      });
    }
  }

  for (const line of lines) {
    if (!line.category) {
      issues.push({
        severity: "error",
        code: "unmapped",
        lineId: line.id,
        message: `Unmapped account: "${line.rawAccountName}".`,
      });
      continue;
    }

    const cat = categoryById.get(line.category);
    if (!cat) continue;

    if (cat.expectedSign === "positive" && line.amount < 0) {
      issues.push({
        severity: "warning",
        code: "sign_mismatch",
        lineId: line.id,
        message: `"${line.rawAccountName}" is negative but mapped to ${cat.label}.`,
      });
    } else if (cat.expectedSign === "negative" && line.amount > 0) {
      issues.push({
        severity: "warning",
        code: "sign_mismatch",
        lineId: line.id,
        message: `"${line.rawAccountName}" is positive; expenses/costs are typically negative.`,
      });
    }
  }

  return issues;
}
