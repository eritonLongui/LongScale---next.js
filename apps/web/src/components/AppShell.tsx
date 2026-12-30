"use client";

import { useEffect, useState } from "react";
import { Download, Sparkles, Upload } from "lucide-react";
import { FloatingHeader } from "@/components/FloatingHeader";
import { useAuth } from "@/components/AuthProvider";
import { LoginScreen } from "@/components/LoginScreen";
import { SegmentedControl, type SegmentOption } from "@/components/SegmentedControl";
import { KpiGrid } from "@/components/KpiGrid";
import { ChartsGrid } from "@/components/ChartsGrid";
import { FloatingToast } from "@/components/FloatingToast";
import { CompaniesView } from "@/components/CompaniesView";
import { DiagnosticsView } from "@/components/DiagnosticsView";
import { DreView } from "@/components/DreView";
import { AssistantView } from "@/components/AssistantView";
import type { DreSavedPeriod } from "@/lib/dre-schema";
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
  { id: "revenue", label: "Receita" },
  { id: "margin", label: "Margens" },
  { id: "costs", label: "Custos" },
];

const PERIOD_OPTIONS: SegmentOption<PeriodId>[] = [
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "12m", label: "12M" },
];

const PAGE_COPY: Record<NavTabId, { title: string; subtitle: string; action: string }> = {
  overview: {
    title: "Visão Geral da Carteira",
    subtitle: "Resumo consolidado dos clientes PME ativos (dados mockados).",
    action: "Exportar resumo",
  },
  companies: {
    title: "Empresas",
    subtitle: "Perfis de clientes, segmentos e status do diagnóstico.",
    action: "Exportar lista",
  },
  diagnostics: {
    title: "Diagnósticos",
    subtitle: "Questionários versionados exportáveis em CSV, XLSX e PDF.",
    action: "Baixar modelo",
  },
  dre: {
    title: "Estruturação da DRE",
    subtitle: "Importe demonstrativos CSV/XLSX, mapeie contas e valide períodos.",
    action: "Importar DRE",
  },
  assistant: {
    title: "Assistente de IA",
    subtitle: "Hipóteses contextualizadas baseadas em dados verificados da empresa.",
    action: "Nova conversa",
  },
};

export function AppShell() {
  const { configured, loading, session, user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTabId>("overview");
  const [metricFilter, setMetricFilter] = useState<MetricFilterId>("revenue");
  const [period, setPeriod] = useState<PeriodId>("90d");
  const [companies, setCompanies] = useState<CompanyRecord[]>(INITIAL_MOCK_COMPANIES);
  const [savedDrePeriods, setSavedDrePeriods] = useState<DreSavedPeriod[]>([]);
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
        Carregando sessão...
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
        onNewAction={() => showToast("Ação registrada: rascunho de nova empresa (mock).")}
        onSearchClick={() => showToast("Busca rápida (⌘K) será conectada em breve.")}
        onNotificationsClick={() => showToast("2 diagnósticos aguardando revisão.")}
        onSignOut={configured && user ? () => void signOut() : undefined}
        userEmail={user?.email ?? null}
      />

      <main className="mx-auto max-w-[1360px] px-4 pt-8 sm:px-6 lg:px-8">
        {!configured && (
          <div className="mb-6 rounded-2xl border border-[#5B21B6]/20 bg-[#F3EFFF] px-4 py-2.5 text-xs text-[#4C1D95]">
            Modo preview: as variáveis do Supabase ainda não foram definidas. Configure{" "}
            <code className="font-semibold">apps/web/.env.local</code> para ativar login do
            consultor e persistência real.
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
          <DreView
            companies={companies}
            savedPeriods={savedDrePeriods}
            onSavePeriod={(saved) => setSavedDrePeriods((prev) => [saved, ...prev])}
            onNotify={showToast}
          />
        )}

        {/* Assistant View */}
        {activeTab === "assistant" && (
          <AssistantView
            companies={companies}
            savedDrePeriods={savedDrePeriods}
            accessToken={session?.access_token ?? null}
            onNotify={showToast}
          />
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
