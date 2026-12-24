export type NavTabId = "overview" | "companies" | "diagnostics" | "dre" | "assistant";

export interface NavItem {
  id: NavTabId;
  label: string;
  badge?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview" },
  { id: "companies", label: "Companies", badge: 4 },
  { id: "diagnostics", label: "Diagnostics", badge: 2 },
  { id: "dre", label: "DRE" },
  { id: "assistant", label: "Assistant" },
];

export type MetricFilterId = "revenue" | "margin" | "costs";
export type PeriodId = "30d" | "90d" | "12m";

export interface KpiCardData {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: "up" | "down" | "neutral";
  hint: string;
  featured?: boolean;
}

export interface SeriesPoint {
  label: string;
  value: number;
  formatted: string;
}

export const KPI_BY_FILTER: Record<MetricFilterId, KpiCardData[]> = {
  revenue: [
    {
      id: "net-revenue",
      label: "Net Revenue",
      value: "R$ 1.48M",
      delta: "+12.4%",
      trend: "up",
      hint: "vs. previous period",
      featured: true,
    },
    {
      id: "gross-margin",
      label: "Gross Margin",
      value: "41.8%",
      delta: "+2.1 pp",
      trend: "up",
      hint: "across 4 active SMEs",
    },
    {
      id: "ebitda",
      label: "EBITDA Margin",
      value: "18.6%",
      delta: "+1.3 pp",
      trend: "up",
      hint: "operating efficiency",
    },
    {
      id: "open-hypotheses",
      label: "Open Hypotheses",
      value: "7",
      delta: "3 high",
      trend: "neutral",
      hint: "pending client check",
    },
  ],
  margin: [
    {
      id: "avg-margin",
      label: "Avg. Contribution",
      value: "36.2%",
      delta: "+1.9 pp",
      trend: "up",
      hint: "portfolio weighted",
      featured: true,
    },
    {
      id: "best-segment",
      label: "Top Segment",
      value: "B2B",
      delta: "48.0%",
      trend: "up",
      hint: "gross margin leader",
    },
    {
      id: "fixed-cost-ratio",
      label: "Fixed Cost Ratio",
      value: "22.4%",
      delta: "-1.1 pp",
      trend: "up",
      hint: "lower is better",
    },
    {
      id: "net-profit",
      label: "Net Profit",
      value: "R$ 192K",
      delta: "+8.7%",
      trend: "up",
      hint: "after taxes & debt",
    },
  ],
  costs: [
    {
      id: "total-costs",
      label: "Operating Costs",
      value: "R$ 864K",
      delta: "-3.2%",
      trend: "up",
      hint: "reduction vs. baseline",
      featured: true,
    },
    {
      id: "payroll",
      label: "Payroll Share",
      value: "31.5%",
      delta: "+0.4 pp",
      trend: "down",
      hint: "of net revenue",
    },
    {
      id: "cogs",
      label: "COGS / CMV",
      value: "58.2%",
      delta: "-2.1 pp",
      trend: "up",
      hint: "direct cost share",
    },
    {
      id: "anomalies",
      label: "Cost Alerts",
      value: "3",
      delta: "2 new",
      trend: "neutral",
      hint: "flagged for review",
    },
  ],
};

export const AREA_SERIES_BY_PERIOD: Record<PeriodId, SeriesPoint[]> = {
  "30d": [
    { label: "W1", value: 310, formatted: "R$ 310K" },
    { label: "W2", value: 348, formatted: "R$ 348K" },
    { label: "W3", value: 332, formatted: "R$ 332K" },
    { label: "W4", value: 390, formatted: "R$ 390K" },
    { label: "W5", value: 425, formatted: "R$ 425K" },
    { label: "W6", value: 468, formatted: "R$ 468K" },
  ],
  "90d": [
    { label: "Oct W1", value: 280, formatted: "R$ 280K" },
    { label: "Oct W3", value: 320, formatted: "R$ 320K" },
    { label: "Nov W1", value: 365, formatted: "R$ 365K" },
    { label: "Nov W3", value: 352, formatted: "R$ 352K" },
    { label: "Dec W1", value: 418, formatted: "R$ 418K" },
    { label: "Dec W3", value: 492, formatted: "R$ 492K" },
  ],
  "12m": [
    { label: "Jul", value: 1020, formatted: "R$ 1.02M" },
    { label: "Aug", value: 1110, formatted: "R$ 1.11M" },
    { label: "Sep", value: 1085, formatted: "R$ 1.09M" },
    { label: "Oct", value: 1240, formatted: "R$ 1.24M" },
    { label: "Nov", value: 1360, formatted: "R$ 1.36M" },
    { label: "Dec", value: 1480, formatted: "R$ 1.48M" },
  ],
};

export const BAR_SERIES_BY_PERIOD: Record<PeriodId, SeriesPoint[]> = {
  "30d": [
    { label: "Mon", value: 14, formatted: "14.0%" },
    { label: "Tue", value: 16, formatted: "16.0%" },
    { label: "Wed", value: 15, formatted: "15.0%" },
    { label: "Thu", value: 18, formatted: "18.0%" },
    { label: "Fri", value: 17, formatted: "17.0%" },
    { label: "Sat", value: 21, formatted: "21.0%" },
  ],
  "90d": [
    { label: "Jul", value: 13, formatted: "13.2%" },
    { label: "Aug", value: 15, formatted: "14.8%" },
    { label: "Sep", value: 14, formatted: "14.1%" },
    { label: "Oct", value: 17, formatted: "16.9%" },
    { label: "Nov", value: 18, formatted: "17.5%" },
    { label: "Dec", value: 19, formatted: "18.6%" },
  ],
  "12m": [
    { label: "Q1", value: 12, formatted: "12.4%" },
    { label: "Q2", value: 14, formatted: "14.0%" },
    { label: "Q3", value: 16, formatted: "15.8%" },
    { label: "Q4", value: 19, formatted: "18.6%" },
  ],
};

export const MOCK_COMPANIES = [
  {
    id: "comp-1",
    name: "Aurora B2B Supply",
    segment: "B2B",
    revenue: "R$ 540K / mo",
    teamSize: 28,
    status: "DRE Mapped",
  },
  {
    id: "comp-2",
    name: "Vila Retail Goods",
    segment: "Retail",
    revenue: "R$ 380K / mo",
    teamSize: 19,
    status: "Review Pending",
  },
  {
    id: "comp-3",
    name: "Norte Tech Services",
    segment: "Services",
    revenue: "R$ 310K / mo",
    teamSize: 14,
    status: "DRE Mapped",
  },
  {
    id: "comp-4",
    name: "Campo Logistics",
    segment: "B2B",
    revenue: "R$ 250K / mo",
    teamSize: 22,
    status: "Diagnostic Sent",
  },
];

export const MOCK_DIAGNOSTICS = [
  {
    id: "diag-1",
    company: "Vila Retail Goods",
    version: "v1.2",
    updatedAt: "Dec 22, 2026",
    status: "Awaiting Review",
  },
  {
    id: "diag-2",
    company: "Campo Logistics",
    version: "v1.2",
    updatedAt: "Dec 20, 2026",
    status: "Exported (XLSX)",
  },
];
