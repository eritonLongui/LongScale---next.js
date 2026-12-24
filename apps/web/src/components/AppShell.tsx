"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, Sparkles, Upload } from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { useAuth } from "@/components/AuthProvider";
import { LoginScreen } from "@/components/LoginScreen";
import { SegmentedControl, type SegmentOption } from "@/components/SegmentedControl";
import { KpiGrid } from "@/components/KpiGrid";
import { ChartsGrid } from "@/components/ChartsGrid";
import { FloatingToast } from "@/components/FloatingToast";
import { CompaniesView } from "@/components/CompaniesView";
import { DiagnosticsView } from "@/components/DiagnosticsView";
import {
  INITIAL_MOCK_COMPANIES,
  deleteCompany,
  listCompanies,
  saveCompany,
  type CompanyInput,
  type CompanyRecord,
} from "@/lib/companies-store";
import {
  AREA_SERIES_BY_PERIOD,
  BAR_SERIES_BY_PERIOD,
  KPI_BY_FILTER,
  type MetricFilterId,
  type NavTabId,
  type PeriodId,
} from "@/lib/mock-data";

const METRIC_OPTIONS: SegmentOption<MetricFilterId>[] = [
  { id: "revenue", label: "Revenue" },
  { id: "margin", label: "Margins" },
  { id: "costs", label: "Costs" },
];

const PERIOD_OPTIONS: SegmentOption<PeriodId>[] = [
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "12m", label: "12M" },
];

const PAGE_COPY: Record<NavTabId, { title: string; subtitle: string; action: string }> = {
  overview: {
    title: "Portfolio Overview",
    subtitle: "Consolidated snapshot across active SME clients (mock data).",
    action: "Export snapshot",
  },
  companies: {
    title: "Companies",
    subtitle: "Client profiles, segments, and diagnostic readiness.",
    action: "Export list",
  },
  diagnostics: {
    title: "Diagnostics",
    subtitle: "Versioned questionnaires exported in CSV, XLSX, and PDF.",
    action: "Download template",
  },
  dre: {
    title: "DRE Structuring",
    subtitle: "Import CSV/XLSX statements, map accounts, and validate periods.",
    action: "Import DRE",
  },
  assistant: {
    title: "AI Assistant",
    subtitle: "Contextual hypotheses grounded in verified company data.",
    action: "New thread",
  },
};

export function AppShell() {
  const { configured, loading, user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTabId>("overview");
  const [metricFilter, setMetricFilter] = useState<MetricFilterId>("revenue");
  const [period, setPeriod] = useState<PeriodId>("90d");
  const [companies, setCompanies] = useState<CompanyRecord[]>(INITIAL_MOCK_COMPANIES);
  const [toast, setToast] = useState<{ visible: boolean; message: string }>({
    visible: false,
    message: "",
  });

  useEffect(() => {
    if (!configured || !user) return;
    listCompanies()
      .then((rows) => {
        if (rows) setCompanies(rows);
      })
      .catch(() => {
        setToast({ visible: true, message: "Could not load companies from Supabase." });
      });
  }, [configured, user]);

  const handleSaveCompany = async (input: CompanyInput, existingId?: string) => {
    if (configured && user) {
      const saved = await saveCompany(input, existingId);
      if (saved) {
        setCompanies((prev) =>
          existingId
            ? prev.map((c) => (c.id === existingId ? saved : c))
            : [saved, ...prev],
        );
        showToast(existingId ? `Updated ${saved.name}.` : `Created ${saved.name}.`);
        return;
      }
    }

    const now = new Date().toISOString().slice(0, 10);
    if (existingId) {
      setCompanies((prev) =>
        prev.map((c) => (c.id === existingId ? { ...c, ...input, updatedAt: now } : c)),
      );
      showToast(`Updated ${input.name} (local preview).`);
    } else {
      const next: CompanyRecord = {
        ...input,
        id: `comp-${Date.now()}`,
        updatedAt: now,
      };
      setCompanies((prev) => [next, ...prev]);
      showToast(`Created ${input.name} (local preview).`);
    }
  };

  const handleDeleteCompany = async (company: CompanyRecord) => {
    if (configured && user) {
      await deleteCompany(company.id);
    }
    setCompanies((prev) => prev.filter((c) => c.id !== company.id));
    showToast(`Deleted ${company.name}.`);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#ECECE7] text-sm text-[#6B7280]">
        Loading session...
      </div>
    );
  }

  if (configured && !user) {
    return <LoginScreen />;
  }

  const showToast = (message: string) => {
    setToast({ visible: true, message });
  };

  const copy = PAGE_COPY[activeTab];

  return (
    <div className="min-h-screen bg-[#ECECE7] pb-24 text-[#111111]">
      <FloatingHeader
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onNewAction={() => showToast("Action queued: New company draft (mock).")}
        onSearchClick={() => showToast("Quick search (⌘K) will be wired in Stage 04.")}
        onNotificationsClick={() => showToast("2 diagnostics are waiting for review.")}
        onSignOut={configured && user ? () => void signOut() : undefined}
        userEmail={user?.email ?? null}
      />

      <main className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        {!configured && (
          <div className="mb-6 rounded-2xl border border-[#5B21B6]/20 bg-[#F3EFFF] px-4 py-2.5 text-xs text-[#4C1D95]">
            Preview mode: Supabase env vars are not set yet. Configure{" "}
            <code className="font-semibold">apps/web/.env.local</code> to enable consultant sign-in
            and live persistence.
          </div>
        )}
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
              {copy.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#6B7280]">{copy.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => showToast(`${copy.action} triggered (mock preview).`)}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#111111] shadow-[0_6px_20px_rgba(0,0,0,0.05)] transition hover:bg-[#F4F4F0]"
          >
            {activeTab === "dre" ? (
              <Upload className="h-3.5 w-3.5 text-[#5B21B6]" />
            ) : activeTab === "assistant" ? (
              <Sparkles className="h-3.5 w-3.5 text-[#5B21B6]" />
            ) : (
              <Download className="h-3.5 w-3.5 text-[#5B21B6]" />
            )}
            {copy.action}
          </button>
        </div>

        {/* Overview View */}
        {activeTab === "overview" && (
          <div className="mt-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmentedControl
                ariaLabel="Metric filter"
                options={METRIC_OPTIONS}
                value={metricFilter}
                onChange={setMetricFilter}
              />
              <SegmentedControl
                ariaLabel="Period selector"
                options={PERIOD_OPTIONS}
                value={period}
                onChange={setPeriod}
              />
            </div>

            <KpiGrid items={KPI_BY_FILTER[metricFilter]} />

            <ChartsGrid
              areaSeries={AREA_SERIES_BY_PERIOD[period]}
              barSeries={BAR_SERIES_BY_PERIOD[period]}
              periodLabel={period.toUpperCase()}
            />
          </div>
        )}

        {/* Companies View */}
        {activeTab === "companies" && (
          <CompaniesView
            companies={companies}
            onSave={handleSaveCompany}
            onDelete={handleDeleteCompany}
            onNotify={showToast}
          />
        )}

        {/* Diagnostics View */}
        {activeTab === "diagnostics" && (
          <DiagnosticsView companies={companies} onNotify={showToast} />
        )}

        {/* DRE View */}
        {activeTab === "dre" && (
          <section className="mt-8 rounded-[24px] bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3EFFF] text-[#5B21B6]">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#111111]">
                    CSV / XLSX DRE Import Workspace
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Account mapping, validation rules, and consultant review will connect in Stage
                    05.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast("Sample DRE template preview (Stage 05).")}
                className="rounded-full bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4C1D95]"
              >
                Preview Mapping
              </button>
            </div>
          </section>
        )}

        {/* Assistant View */}
        {activeTab === "assistant" && (
          <section className="mt-8 rounded-[24px] bg-white p-8 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#5B21B6] text-white">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[#111111]">
                  Contextual Investigation Assistant
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Powered by Gemini API via Cloudflare AI Gateway (Stages 07–08). Outputs are
                  hypotheses only.
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      <FloatingToast
        visible={toast.visible}
        message={toast.message}
        onUndo={() => setToast({ visible: false, message: "" })}
        onDismiss={() => setToast({ visible: false, message: "" })}
      />
    </div>
  );
}
