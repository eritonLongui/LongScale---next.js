export const DIAGNOSTIC_FORM_VERSION = "v1.0";

export interface DiagnosticQuestion {
  key: string;
  section: string;
  label: string;
  guidance: string;
  required?: boolean;
}

export interface DiagnosticAnswerRow {
  key: string;
  section: string;
  label: string;
  rawAnswer: string;
  reviewedAnswer: string;
  status: "ok" | "missing" | "unknown_key";
}

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    key: "revenue_model",
    section: "Business Context",
    label: "How does the company generate revenue?",
    guidance: "e.g., recurring contracts, unit sales, project fees, marketplace.",
    required: true,
  },
  {
    key: "main_products_services",
    section: "Business Context",
    label: "What are the top 3 products or services by revenue?",
    guidance: "Include rough share of total revenue if known.",
    required: true,
  },
  {
    key: "pricing_method",
    section: "Commercial",
    label: "How are prices currently set and updated?",
    guidance: "e.g., markup over cost, competitor matching, value-based.",
  },
  {
    key: "payment_terms",
    section: "Commercial",
    label: "Average payment terms (receivables vs. payables)?",
    guidance: "e.g., customers pay in 30 days; suppliers in 15 days.",
  },
  {
    key: "biggest_cost_drivers",
    section: "Cost Structure",
    label: "What are the largest fixed and variable cost drivers?",
    guidance: "e.g., payroll, rent, freight, raw materials, paid ads.",
    required: true,
  },
  {
    key: "margin_pain_points",
    section: "Cost Structure",
    label: "Where do you suspect margin leakage or waste today?",
    guidance: "List concrete observations from the owner or manager.",
  },
  {
    key: "accounting_maturity",
    section: "Financial Governance",
    label: "How are financial records maintained?",
    guidance: "e.g., ERP, spreadsheets, external accountant, bank statements only.",
  },
  {
    key: "top_goals_12m",
    section: "Priorities",
    label: "What are the main financial priorities for the next 12 months?",
    guidance: "e.g., improve cash flow, grow gross margin, cut debt.",
  },
];
