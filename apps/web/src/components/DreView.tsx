"use client";

import { useMemo, useState, type ChangeEvent } from "react";
import { AlertTriangle, CheckCircle2, Download, Upload } from "lucide-react";
import type { CompanyRecord } from "@/lib/companies-store";
import {
  CANONICAL_DRE_CATEGORIES,
  validateDreDraft,
  type CanonicalDreCategoryId,
  type DreLineDraft,
  type DreSavedPeriod,
} from "@/lib/dre-schema";
import { downloadDreTemplateCsv, parseDreFile } from "@/lib/dre-io";

interface DreViewProps {
  companies: CompanyRecord[];
  savedPeriods: DreSavedPeriod[];
  onSavePeriod: (period: DreSavedPeriod) => void;
  onNotify: (message: string) => void;
}

export function DreView({ companies, savedPeriods, onSavePeriod, onNotify }: DreViewProps) {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>(companies[0]?.id ?? "");
  const [periodLabel, setPeriodLabel] = useState("2026-11");
  const [draftLines, setDraftLines] = useState<DreLineDraft[] | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const companyPeriods = useMemo(
    () => savedPeriods.filter((p) => p.companyId === selectedCompanyId),
    [savedPeriods, selectedCompanyId],
  );

  const issues = useMemo(() => {
    if (!draftLines) return [];
    return validateDreDraft(
      draftLines,
      companyPeriods.map((p) => p.periodLabel),
    );
  }, [draftLines, companyPeriods]);

  const errorCount = issues.filter((i) => i.severity === "error").length;

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const parsed = await parseDreFile(file, periodLabel);
    setDraftLines(parsed);
    setFileName(file.name);
    onNotify(`Parsed ${parsed.length} DRE lines from ${file.name}. Map & review before saving.`);
    e.target.value = "";
  };

  const updateCategory = (lineId: string, category: CanonicalDreCategoryId | "") => {
    setDraftLines((prev) =>
      prev ? prev.map((line) => (line.id === lineId ? { ...line, category } : line)) : null,
    );
  };

  const confirmSave = () => {
    if (!draftLines || !selectedCompanyId || errorCount > 0) return;
    const saved: DreSavedPeriod = {
      id: `dre-${Date.now()}`,
      companyId: selectedCompanyId,
      periodLabel: draftLines[0]?.periodLabel || periodLabel,
      lines: draftLines,
      savedAt: new Date().toISOString().slice(0, 10),
    };
    onSavePeriod(saved);
    setDraftLines(null);
    setFileName(null);
    onNotify(`Saved DRE period ${saved.periodLabel}.`);
  };

  return (
    <section className="mt-8 space-y-6">
      {/* Import Controls */}
      <article className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">Import DRE (CSV / XLSX)</h2>
            <p className="mt-0.5 text-xs text-[#6B7280]">
              Map imported accounts to canonical categories and review validation alerts before
              saving.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              aria-label="Select company"
              className="rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-medium text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              aria-label="Period label"
              placeholder="2026-11"
              className="w-28 rounded-full bg-[#F4F4F0] px-3.5 py-2 text-xs font-medium text-[#111111] outline-none focus:ring-2 focus:ring-[#5B21B6]"
            />

            <button
              type="button"
              onClick={() => {
                downloadDreTemplateCsv();
                onNotify("Downloaded DRE CSV template.");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#ECECE7]"
            >
              <Download className="h-3.5 w-3.5 text-[#5B21B6]" />
              Template
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#4C1D95]">
              <Upload className="h-3.5 w-3.5" />
              Import File
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={(e) => void handleFileUpload(e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Mapping & Validation Review */}
        {draftLines && (
          <div className="mt-6 space-y-4 border-t border-[#ECECE7] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#111111]">
                Mapping <span className="text-[#5B21B6]">{fileName}</span> ({draftLines.length}{" "}
                lines)
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDraftLines(null);
                    setFileName(null);
                  }}
                  className="rounded-full bg-[#F4F4F0] px-3.5 py-1.5 text-xs font-semibold text-[#111111]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={errorCount > 0}
                  onClick={confirmSave}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#4C1D95] disabled:opacity-45"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Confirm & Save Period
                </button>
              </div>
            </div>

            {issues.length > 0 && (
              <div className="space-y-1.5 rounded-2xl bg-amber-50 p-3 text-xs text-amber-900">
                {issues.map((issue, idx) => (
                  <div key={`${issue.code}-${idx}`} className="flex items-center gap-2">
                    <AlertTriangle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        issue.severity === "error" ? "text-rose-600" : "text-amber-600"
                      }`}
                    />
                    <span>{issue.message}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#ECECE7] text-[#6B7280]">
                    <th className="py-2 pr-4 font-medium">Raw Account</th>
                    <th className="py-2 pr-4 text-right font-medium">Amount (BRL)</th>
                    <th className="py-2 pr-4 font-medium">Period</th>
                    <th className="py-2 font-medium">Mapped Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F4F4F0]">
                  {draftLines.map((line) => (
                    <tr key={line.id}>
                      <td className="py-2.5 pr-4 font-medium text-[#111111]">
                        {line.rawAccountName}
                      </td>
                      <td
                        className={`py-2.5 pr-4 text-right font-mono ${
                          line.amount < 0 ? "text-rose-700" : "text-[#111111]"
                        }`}
                      >
                        {line.amount.toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-2.5 pr-4 text-[#6B7280]">{line.periodLabel}</td>
                      <td className="py-2.5">
                        <select
                          value={line.category}
                          onChange={(e) =>
                            updateCategory(line.id, e.target.value as CanonicalDreCategoryId | "")
                          }
                          className="w-full max-w-xs rounded-full bg-[#F4F4F0] px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-[#5B21B6]"
                        >
                          <option value="">— Select category —</option>
                          {CANONICAL_DRE_CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </article>

      {/* Saved Periods */}
      <article className="rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
        <h3 className="text-base font-semibold text-[#111111]">Saved DRE Periods</h3>
        {companyPeriods.length === 0 ? (
          <p className="mt-2 text-xs text-[#6B7280]">
            No DRE periods saved for this company yet. Download the template or import a CSV/XLSX
            file above.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {companyPeriods.map((period) => (
              <div
                key={period.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F9F9F6] px-4 py-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-[#111111]">Period {period.periodLabel}</span>
                  <span className="ml-2 text-[#6B7280]">
                    {period.lines.length} mapped lines · Saved {period.savedAt}
                  </span>
                </div>
                <span className="rounded-full bg-[#F3EFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B21B6]">
                  Reviewed
                </span>
              </div>
            ))}
          </div>
        )}
      </article>
    </section>
  );
}
