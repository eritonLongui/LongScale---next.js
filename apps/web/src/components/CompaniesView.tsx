"use client";

import { useState, type FormEvent } from "react";
import { Download, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import {
  exportCompanyBundle,
  type CompanyInput,
  type CompanyRecord,
} from "@/lib/companies-store";

interface CompaniesViewProps {
  companies: CompanyRecord[];
  onSave: (input: CompanyInput, existingId?: string) => Promise<void>;
  onDelete: (company: CompanyRecord) => Promise<void>;
  onNotify: (message: string) => void;
}

const EMPTY_FORM: CompanyInput = {
  name: "",
  segment: "B2B",
  businessModel: "",
  reportedRevenue: null,
  revenuePeriod: "Monthly",
  teamSize: null,
  operationNotes: "",
};

export function CompaniesView({
  companies,
  onSave,
  onDelete,
  onNotify,
}: CompaniesViewProps) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<CompanyInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const filtered = companies.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.segment.toLowerCase().includes(q) ||
      c.businessModel.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (company: CompanyRecord) => {
    setEditingId(company.id);
    setForm({
      name: company.name,
      segment: company.segment,
      businessModel: company.businessModel,
      reportedRevenue: company.reportedRevenue,
      revenuePeriod: company.revenuePeriod,
      teamSize: company.teamSize,
      operationNotes: company.operationNotes,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await onSave({ ...form, name: form.name.trim() }, editingId ?? undefined);
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-8 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, segmento ou modelo..."
            className="w-full rounded-full bg-white py-2.5 pl-10 pr-4 text-xs text-[#111111] shadow-[0_6px_20px_rgba(0,0,0,0.04)] outline-none ring-1 ring-transparent transition focus:ring-[#5B21B6]"
          />
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#5B21B6] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(91,33,182,0.25)] transition hover:bg-[#4C1D95]"
        >
          <Plus className="h-3.5 w-3.5" />
          Adicionar Empresa
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#111111]">
              {editingId ? "Editar Empresa" : "Nova Empresa"}
            </h2>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full p-1.5 text-[#6B7280] hover:bg-[#F4F4F0] hover:text-[#111111]"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-xs font-medium text-[#111111]">
              Company Name *
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              />
            </label>

            <label className="block text-xs font-medium text-[#111111]">
              Segment
              <select
                value={form.segment}
                onChange={(e) => setForm({ ...form, segment: e.target.value })}
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              >
                <option value="B2B">B2B</option>
                <option value="Retail">Retail</option>
                <option value="Services">Services</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="block text-xs font-medium text-[#111111]">
              Business Model
              <input
                value={form.businessModel}
                onChange={(e) => setForm({ ...form, businessModel: e.target.value })}
                placeholder="e.g., Recurring contracts"
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              />
            </label>

            <label className="block text-xs font-medium text-[#111111]">
              Reported Revenue (BRL)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.reportedRevenue ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    reportedRevenue: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              />
            </label>

            <label className="block text-xs font-medium text-[#111111]">
              Revenue Period
              <select
                value={form.revenuePeriod}
                onChange={(e) => setForm({ ...form, revenuePeriod: e.target.value })}
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              >
                <option value="Monthly">Monthly</option>
                <option value="Annual">Annual</option>
                <option value="Quarterly">Quarterly</option>
              </select>
            </label>

            <label className="block text-xs font-medium text-[#111111]">
              Team Size
              <input
                type="number"
                min="0"
                step="1"
                value={form.teamSize ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    teamSize: e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
              />
            </label>
          </div>

          <label className="mt-4 block text-xs font-medium text-[#111111]">
            Operational Description
            <textarea
              rows={3}
              value={form.operationNotes}
              onChange={(e) => setForm({ ...form, operationNotes: e.target.value })}
              placeholder="Summarize key channels, operations, and known financial context."
              className="mt-1.5 w-full rounded-2xl bg-[#F4F4F0] px-3.5 py-2 text-sm outline-none focus:ring-2 focus:ring-[#5B21B6]"
            />
          </label>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-full bg-[#F4F4F0] px-4 py-2 text-xs font-semibold text-[#111111]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#5B21B6] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#4C1D95] disabled:opacity-60"
            >
              {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Empresa"}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((company) => (
          <article
            key={company.id}
            className="flex flex-col justify-between rounded-[24px] bg-white p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#111111]">{company.name}</h3>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {company.segment}
                  {company.businessModel ? ` · ${company.businessModel}` : ""}
                </p>
              </div>
              <span className="rounded-full bg-[#F3EFFF] px-3 py-1 text-[11px] font-semibold text-[#5B21B6]">
                {company.teamSize ?? "—"} staff
              </span>
            </div>

            {company.operationNotes && (
              <p className="mt-3 text-xs leading-relaxed text-[#6B7280]">
                {company.operationNotes}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECECE7] pt-4 text-xs">
              <div>
                <span className="text-[#6B7280]">Revenue ({company.revenuePeriod}): </span>
                <span className="font-semibold text-[#111111]">
                  {company.reportedRevenue !== null
                    ? `R$ ${company.reportedRevenue.toLocaleString("pt-BR")}`
                    : "Not set"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(company)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F0] px-3 py-1.5 font-medium text-[#111111] hover:bg-[#ECECE7]"
                >
                  <Pencil className="h-3 w-3" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportCompanyBundle(company);
                    onNotify(`Exported ${company.name} JSON bundle.`);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#F4F4F0] px-3 py-1.5 font-medium text-[#111111] hover:bg-[#ECECE7]"
                >
                  <Download className="h-3 w-3" />
                  Exportar
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(company)}
                  className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3 w-3" />
                  Excluir
                </button>
              </div>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="col-span-full rounded-[24px] bg-white p-10 text-center text-sm text-[#6B7280]">
            Nenhuma empresa encontrada para sua busca.
          </div>
        )}
      </div>
    </section>
  );
}
