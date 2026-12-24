import * as XLSX from "xlsx";
import {
  DIAGNOSTIC_FORM_VERSION,
  DIAGNOSTIC_QUESTIONS,
  type DiagnosticAnswerRow,
} from "@/lib/diagnostic-schema";

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function exportDiagnosticCsv(companyName?: string) {
  const headers = ["form_version", "key", "section", "question", "guidance", "answer"];
  const rows = DIAGNOSTIC_QUESTIONS.map((q) =>
    [DIAGNOSTIC_FORM_VERSION, q.key, q.section, q.label, q.guidance, ""]
      .map(escapeCsvCell)
      .join(","),
  );
  const csv = [headers.join(","), ...rows].join("\r\n");
  const slug = companyName ? `-${companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "";
  triggerDownload(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    `diagnostic-${DIAGNOSTIC_FORM_VERSION}${slug}.csv`,
  );
}

export function exportDiagnosticXlsx(companyName?: string) {
  const data = DIAGNOSTIC_QUESTIONS.map((q) => ({
    form_version: DIAGNOSTIC_FORM_VERSION,
    key: q.key,
    section: q.section,
    question: q.label,
    guidance: q.guidance,
    answer: "",
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Diagnostic");

  const slug = companyName ? `-${companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` : "";
  XLSX.writeFile(workbook, `diagnostic-${DIAGNOSTIC_FORM_VERSION}${slug}.xlsx`);
}

export function exportDiagnosticPrintablePdf(companyName?: string) {
  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    return false;
  }

  const title = companyName
    ? `Diagnostic Form (${DIAGNOSTIC_FORM_VERSION}) — ${companyName}`
    : `Diagnostic Form (${DIAGNOSTIC_FORM_VERSION})`;

  const rowsHtml = DIAGNOSTIC_QUESTIONS.map(
    (q, idx) => `
      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:14px 16px;margin-bottom:12px;page-break-inside:avoid;">
        <div style="font-size:11px;font-weight:600;color:#5b21b6;text-transform:uppercase;letter-spacing:0.04em;">
          ${idx + 1}. ${q.section}
        </div>
        <div style="font-size:14px;font-weight:600;color:#111111;margin-top:4px;">${q.label}</div>
        <div style="font-size:12px;color:#6b7280;margin-top:2px;">${q.guidance}</div>
        <div style="margin-top:14px;border-bottom:1px dashed #d1d5db;height:28px;"></div>
        <div style="border-bottom:1px dashed #d1d5db;height:28px;"></div>
      </div>
    `,
  ).join("");

  printWindow.document.write(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>${title}</title>
      </head>
      <body style="font-family:system-ui,-apple-system,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;color:#111111;">
        <header style="margin-bottom:24px;border-bottom:2px solid #5b21b6;padding-bottom:12px;">
          <h1 style="margin:0;font-size:22px;">${title}</h1>
          <p style="margin:6px 0 0;font-size:12px;color:#6b7280;">
            LongScale Financial Consulting Assistant — Printable version (import responses via CSV/XLSX).
          </p>
        </header>
        ${rowsHtml}
        <script>window.onload = function() { window.print(); }</script>
      </body>
    </html>
  `);
  printWindow.document.close();
  return true;
}

export async function parseDiagnosticFile(file: File): Promise<DiagnosticAnswerRow[]> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return [];
  }

  const sheet = workbook.Sheets[firstSheetName];
  if (!sheet) {
    return [];
  }

  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: "" });
  const byKey = new Map(DIAGNOSTIC_QUESTIONS.map((q) => [q.key, q]));
  const seenKeys = new Set<string>();
  const parsed: DiagnosticAnswerRow[] = [];

  for (const row of rawRows) {
    const key = String(row.key ?? row.KEY ?? "").trim();
    const rawAnswer = String(row.answer ?? row.ANSWER ?? row.response ?? "").trim();
    if (!key) continue;

    seenKeys.add(key);
    const question = byKey.get(key);
    if (!question) {
      parsed.push({
        key,
        section: "Unrecognized",
        label: String(row.question ?? key),
        rawAnswer,
        reviewedAnswer: rawAnswer,
        status: "unknown_key",
      });
      continue;
    }

    parsed.push({
      key: question.key,
      section: question.section,
      label: question.label,
      rawAnswer,
      reviewedAnswer: rawAnswer,
      status: rawAnswer ? "ok" : question.required ? "missing" : "ok",
    });
  }

  // Ensure missing required questions are surfaced during review
  for (const question of DIAGNOSTIC_QUESTIONS) {
    if (!seenKeys.has(question.key)) {
      parsed.push({
        key: question.key,
        section: question.section,
        label: question.label,
        rawAnswer: "",
        reviewedAnswer: "",
        status: question.required ? "missing" : "ok",
      });
    }
  }

  return parsed;
}
