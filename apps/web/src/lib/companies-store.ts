import { getSupabaseClient } from "@/lib/supabase/client";

export interface CompanyRecord {
  id: string;
  name: string;
  segment: string;
  businessModel: string;
  reportedRevenue: number | null;
  revenuePeriod: string;
  teamSize: number | null;
  operationNotes: string;
  updatedAt: string;
}

export type CompanyInput = Omit<CompanyRecord, "id" | "updatedAt">;

export const INITIAL_MOCK_COMPANIES: CompanyRecord[] = [
  {
    id: "comp-1",
    name: "Aurora B2B Supply",
    segment: "B2B",
    businessModel: "Recurring wholesale contracts",
    reportedRevenue: 540000,
    revenuePeriod: "Monthly",
    teamSize: 28,
    operationNotes: "Distribution center serving 140 regional clients.",
    updatedAt: "2026-12-22",
  },
  {
    id: "comp-2",
    name: "Vila Retail Goods",
    segment: "Retail",
    businessModel: "Multi-store retail + online pickup",
    reportedRevenue: 380000,
    revenuePeriod: "Monthly",
    teamSize: 19,
    operationNotes: "High SKU turnover; margin pressure from freight.",
    updatedAt: "2026-12-21",
  },
  {
    id: "comp-3",
    name: "Norte Tech Services",
    segment: "Services",
    businessModel: "Retainer & implementation projects",
    reportedRevenue: 310000,
    revenuePeriod: "Monthly",
    teamSize: 14,
    operationNotes: "Payroll represents primary fixed cost.",
    updatedAt: "2026-12-19",
  },
  {
    id: "comp-4",
    name: "Campo Logistics",
    segment: "B2B",
    businessModel: "Contract freight & warehousing",
    reportedRevenue: 250000,
    revenuePeriod: "Monthly",
    teamSize: 22,
    operationNotes: "Fleet maintenance costs vary seasonally.",
    updatedAt: "2026-12-18",
  },
];

export async function listCompanies(): Promise<CompanyRecord[] | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("companies")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error || !data) {
    throw new Error(error?.message ?? "Failed to load companies");
  }

  return data.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    segment: String(row.segment ?? "Other"),
    businessModel: String(row.business_model ?? ""),
    reportedRevenue: row.reported_revenue === null ? null : Number(row.reported_revenue),
    revenuePeriod: String(row.revenue_period ?? "Monthly"),
    teamSize: row.team_size === null ? null : Number(row.team_size),
    operationNotes: String(row.operation_notes ?? ""),
    updatedAt: String(row.updated_at ?? "").slice(0, 10),
  }));
}

export async function saveCompany(
  input: CompanyInput,
  existingId?: string,
): Promise<CompanyRecord | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const payload = {
    name: input.name,
    segment: input.segment,
    business_model: input.businessModel,
    reported_revenue: input.reportedRevenue,
    revenue_period: input.revenuePeriod,
    team_size: input.teamSize,
    operation_notes: input.operationNotes,
  };

  const query = existingId
    ? supabase.from("companies").update(payload).eq("id", existingId).select().single()
    : supabase.from("companies").insert(payload).select().single();

  const { data, error } = await query;
  if (error || !data) {
    throw new Error(error?.message ?? "Failed to save company");
  }

  return {
    id: String(data.id),
    name: String(data.name),
    segment: String(data.segment ?? "Other"),
    businessModel: String(data.business_model ?? ""),
    reportedRevenue: data.reported_revenue === null ? null : Number(data.reported_revenue),
    revenuePeriod: String(data.revenue_period ?? "Monthly"),
    teamSize: data.team_size === null ? null : Number(data.team_size),
    operationNotes: String(data.operation_notes ?? ""),
    updatedAt: String(data.updated_at ?? "").slice(0, 10),
  };
}

export async function deleteCompany(id: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) {
    throw new Error(error.message);
  }
  return true;
}

export function exportCompanyBundle(company: CompanyRecord) {
  const blob = new Blob([JSON.stringify(company, null, 2)], {
    type: "application/json;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${company.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-export.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
