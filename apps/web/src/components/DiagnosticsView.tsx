"use client";

import { useState, type ChangeEvent } from "react";
import { CheckCircle2, Download, FileSpreadsheet, FileText, Upload } from "lucide-react";
import type { CompanyRecord } from "@/lib/companies-store";
import {
  DIAGNOSTIC_FORM_VERSION,
  type DiagnosticAnswerRow,
} from "@/lib/diagnostic-schema";
import {
  exportDiagnosticCsv,
  exportDiagnosticPrintablePdf,
  exportDiagnosticXlsx,
  parseDiagnosticFile,
} from "@/lib/diagnostic-io";

interface DiagnosticsViewProps {
  companies: CompanyRecord[];
  onNotify: (message: string) => void;
}

export function DiagnosticsView({ companies, onNotify }: DiagnosticsViewProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0]?.id ?? "");
  const [reviewRows, setReviewRows] = useState<DiagnosticAnswerRow[] | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const selectedCompany = companies.find((c) => c.id === selectedCompanyId);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const rows = await parseDiagnosticFile(file);
    setFileName(file.name);
    setReviewRows(rows);
    onNotify(`Parsed ${rows.length} rows from ${file.name}. Review before saving.`);
    event.target.value = "";
  };

  const updateAnswer = (key: string, nextValue: string) => {
    setReviewRows((prev) =>
      prev
        ? prev.map((row) =>
            row.key === key
              ? {
                  ...row,
                  reviewedAnswer: nextValue,
                  status: nextValue.trim() ? "ok" : row.status === "unknown_key" ? "unknown_key" : "missing",
                }
              : row,
          )
        : null,
    );
  };

  const confirmSave = () => {
    if (!reviewRows) return;
    onNotify(
      `Saved ${reviewRows.length} reviewed diagnostic answers for ${selectedCompany?.name ?? "company"}.`,
    );
    setReviewRows(null);
    setFileName(null);
  };

  return (
    <section className="mt-8 space-y-6">
      {/* Export card */}
      <article className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="rounded-full bg-[#F3EFFF] px-3 py-1 text-[11px] font-semibold text-[#5B21B6]">
              Formulário {DIAGNOSTIC_FORM_VERSION}
            </span>
            <h2 className="mt-2 text-lg font-semibold text-[#111111]">
              Exportar Questionário de Diagnóstico
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Baixe em CSV/XLSX para importar depois ou abra a versão imprimível em PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              aria-label="Select company"
              className="rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-medium text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
            >
              {companies.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                exportDiagnosticCsv(selectedCompany?.name);
                onNotify("Diagnostic CSV downloaded.");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#ECECE7]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B21B6]" />
              CSV
            </button>
            <button
              type="button"
              onClick={() => {
                exportDiagnosticXlsx(selectedCompany?.name);
                onNotify("Diagnostic XLSX downloaded.");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#ECECE7]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5 text-[#5B21B6]" />
              XLSX
            </button>
            <button
              type="button"
              onClick={() => {
                const ok = exportDiagnosticPrintablePdf(selectedCompany?.name);
                onNotify(
                  ok
                    ? "Opened printable PDF view."
                    : "Pop-up blocked — allow pop-ups to print PDF.",
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4C1D95]"
            >
              <FileText className="h-3.5 w-3.5" />
              PDF (Print)
            </button>
          </div>
        </div>
      </article>

      {/* Import card */}
      <article className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[#111111]">
              Importar Respostas Preenchidas (CSV / XLSX)
            </h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Todas as respostas importadas exigem revisão do consultor antes de salvar.
            </p>
          </div>

          <label className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2a2a2a]">
            <Upload className="h-3.5 w-3.5" />
            Escolher CSV / XLSX
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </label>
        </div>

        {reviewRows && (
          <div className="mt-6 space-y-4 border-t border-[#ECECE7] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111111]">
                Reviewing <span className="text-[#5B21B6]">{fileName}</span> ({reviewRows.length}{" "}
                items)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReviewRows(null);
                    setFileName(null);
                  }}
                  className="rounded-full bg-[#F4F4F0] px-3.5 py-1.5 text-xs font-semibold text-[#111111]"
                >
                  Descartar
                </button>
                <button
                  type="button"
                  onClick={confirmSave}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4C1D95]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirmar e Salvar
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {reviewRows.map((row) => (
                <div
                  key={row.key}
                  className="rounded-2xl border border-[#ECECE7] bg-[#F9F9F6] p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#5B21B6]">
                        {row.section}
                      </span>
                      <p className="text-xs font-semibold text-[#111111]">{row.label}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        row.status === "ok"
                          ? "bg-emerald-50 text-emerald-700"
                          : row.status === "missing"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {row.status === "ok"
                        ? "Ready"
                        : row.status === "missing"
                          ? "Missing"
                          : "Unknown key"}
                    </span>
                  </div>
                  <textarea
                    rows={2}
                    value={row.reviewedAnswer}
                    onChange={(e) => updateAnswer(row.key, e.target.value)}
                    placeholder="Enter or adjust answer before saving..."
                    className="w-full rounded-xl bg-white px-3 py-2 text-xs text-[#111111] outline-none ring-1 ring-[#ECECE7] focus:ring-[#5B21B6]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </article>
    </section>
  );
}
