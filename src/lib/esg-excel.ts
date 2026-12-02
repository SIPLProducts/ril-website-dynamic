import { findTrendFor, type MetricTrend } from "@/lib/esg-metric-trends";

export type GraphPage = "environmental" | "social";
export interface GraphCard { id: string; title: string }
export const GRAPH_COLUMNS = ["Metric ID", "Metric name", "Financial year", "Value", "Note", "Approximate", "Unit", "Chart title", "Chart type", "Direction", "Percentage", "Summary", "Source"] as const;
export type GraphCell = string | number | boolean | null;
export type GraphRow = GraphCell[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const text = (v: GraphCell | undefined) => v == null ? "" : String(v).trim();

export function graphRows(cards: GraphCard[], trends: MetricTrend[]): GraphRow[] {
  return cards.flatMap((card) => {
    const m = findTrendFor({ id: card.id, label: card.title }, trends);
    const years = m?.years.length ? m.years : [{ year: "FY 2024–25", value: null }, { year: "FY 2025–26", value: null }];
    return years.map((y) => [card.id, m?.label ?? card.title, y.year, y.value, y.note ?? "", y.approximate ? "Yes" : "No", m?.unit ?? "No.", m?.title ?? "", m?.chartType ?? "bar", m?.polarity ?? "neutral", m?.percent ? "Yes" : "No", m?.summary ?? "", m?.source ?? ""]);
  });
}

/** Validate the complete import before returning any updates. Blank values remain unavailable, never zero. */
export function parseGraphRows(headers: GraphRow, rows: GraphRow[], cards: GraphCard[]): MetricTrend[] {
  if (headers.length !== GRAPH_COLUMNS.length || GRAPH_COLUMNS.some((c, i) => text(headers[i]) !== c)) {
    throw new Error(`Columns do not match. Download the sample sheet and keep all ${GRAPH_COLUMNS.length} column headings unchanged and in order.`);
  }
  const groups = new Map<string, MetricTrend>();
  const errors: string[] = [];
  const metadata = new Map<string, string>();
  rows.forEach((row, i) => {
    if (row.every((v) => text(v) === "")) return;
    const n = i + 2;
    try {
      if (row.length > GRAPH_COLUMNS.length && row.slice(GRAPH_COLUMNS.length).some((v) => text(v))) throw new Error("Unexpected extra columns");
      const id = text(row[0]);
      const card = cards.find((c) => c.id === id);
      if (!card) throw new Error("# (S.No) does not match a figure card on this page. Download a fresh sample sheet");
      const label = text(row[1]);
      if (!label) throw new Error("Metric name is empty");
      const fy = text(row[2]).match(/^FY\s+(\d{4})[–-](\d{2})$/);
      if (!fy?.[1] || !fy[2] || (Number(fy[1]) + 1) % 100 !== Number(fy[2])) throw new Error("Financial year must use FY 2025–26 or FY 2025-26 format");
      const year = `FY ${fy[1]}–${fy[2]}`;
      const raw = text(row[3]);
      if (raw && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)) throw new Error("Value must be a number or blank (no commas or % symbol)");
      const value = raw ? Number(raw) : null;
      if (value !== null && !Number.isFinite(value)) throw new Error("Value must be a finite number");
      const yesNo = (idx: number) => {
        const s = text(row[idx]).toLowerCase();
        if (!["yes", "no", "true", "false"].includes(s)) throw new Error(`${GRAPH_COLUMNS[idx]} must be Yes or No`);
        return s === "yes" || s === "true";
      };
      const approximate = yesNo(5), percent = yesNo(10);
      if (percent && value !== null && (value < 0 || value > 100)) throw new Error("Percentage values must be between 0 and 100 (enter 98.5, not 0.985)");
      const unit = text(row[6]);
      const title = text(row[7]);
      const chartType = text(row[8]).toLowerCase();
      if (chartType !== "bar" && chartType !== "line") throw new Error("Chart type must be bar or line");
      const polarity = text(row[9]).toLowerCase();
      if (polarity !== "lower" && polarity !== "higher" && polarity !== "neutral") throw new Error("Direction must be lower, higher or neutral");
      const summary = text(row[11]), source = text(row[12]);
      const signature = JSON.stringify([label, unit, title, chartType, polarity, percent, summary, source]);
      if (metadata.has(id) && metadata.get(id) !== signature) throw new Error("Chart settings must be identical across years for the same Metric ID");
      metadata.set(id, signature);
      const m = groups.get(id) ?? { metricId: id, label, unit, title, chartType, polarity, percent, summary, source, years: [] };
      if (m.years.some((y) => y.year === year)) throw new Error("Duplicate Metric ID and financial year");
      m.years.push({ year, value, note: text(row[4]) || (value === null ? "Not disclosed" : ""), approximate });
      groups.set(id, m);
    } catch (e) { errors.push(`Row ${n}: ${e instanceof Error ? e.message : "Invalid data"}`); }
  });
  if (errors.length) throw new Error(errors.slice(0, 20).join("\n") + (errors.length > 20 ? `\n…and ${errors.length - 20} more errors` : ""));
  if (!groups.size) throw new Error("The sheet contains no graph data");
  return [...groups.values()].map((m) => ({ ...m, years: [...m.years].sort((a, b) => a.year.localeCompare(b.year)) }));
}

/** Replace only included charts; never change graphs belonging to another section. */
export function mergeGraphImport(current: MetricTrend[], imported: MetricTrend[], cards: GraphCard[]): MetricTrend[] {
  const ids = new Set(imported.map((m) => m.metricId));
  const names = new Set(cards.filter((c) => ids.has(c.id)).map((c) => norm(c.title)));
  const old = (m: MetricTrend) => current.find((c) => c.metricId === m.metricId);
  const kept = imported.map((m) => {
    const prev = old(m);
    if (!prev) return m;
    const years = m.years.map((y) => { const p = prev.years.find((q) => q.year === y.year); return p?.segments && !y.segments && p.value === y.value ? { ...y, segments: p.segments } : y; });
    return { ...m, ...(!m.title && prev.title ? { title: prev.title } : {}), years };
  });
  return [...current.filter((m) => m.metricId ? !ids.has(m.metricId) : !names.has(norm(m.label))), ...kept];
}

async function excel() { return (await import("exceljs")).default; }

/** RIL ESG Comparison layout: one row per metric, one column per financial year. */
export const WIDE_SHEET = "ESG Data";
const WIDE_LEAD = ["Section", "#", "Data point", "Unit"] as const;
const CHART_COLS = ["Chart type", "Direction", "Percentage"] as const;
/** Per-year sources are stored together as "FY 2024–25: text | FY 2025–26: text". */
export function splitSources(source: string, years: string[]): string[] {
  const map = new Map<string, string>();
  for (const part of source.split("|")) { const m = part.trim().match(/^(FY\s+\d{4}[–-]\d{2})\s*:\s*(.*)$/); const k = m?.[1] ? fyKey(m[1]) : null; if (k && m?.[2]) map.set(k, m[2].trim()); }
  if (!map.size && source.trim() && years.length) map.set(years[years.length - 1]!, source.trim());
  return years.map((y) => map.get(y) ?? "");
}
const SECTIONS: Record<string, string> = {
  livesimpacted: "CSR & Social Impact", csractivities: "CSR & Social Impact", csrspend: "CSR & Social Impact", healthbeneficiaries: "CSR & Social Impact", studentssupported: "CSR & Social Impact", peopleskilltrained: "CSR & Social Impact",
  employees: "Workforce & Safety", employeehealthinsurancecoverage: "Workforce & Safety", performancereviewscompleted: "Workforce & Safety", ltrlosttimerate: "Workforce & Safety", poshcomplaints: "Workforce & Safety", employeestrainedonhealthsafety: "Workforce & Safety",
  employeescoveredbyequalopportunitypolicies: "Inclusion & Responsible Business", medicalcoverageforemployees: "Inclusion & Responsible Business", procurementfrommsmes: "Inclusion & Responsible Business", directlysourcedfrommsmessmallproducers: "Inclusion & Responsible Business", totalpermanentemployees: "Inclusion & Responsible Business", womenemployees: "Inclusion & Responsible Business", operationsassessedforhealthsafety: "Inclusion & Responsible Business",
};
const FY_RE = /^FY\s+(\d{4})[–-](\d{2})$/;
const fyKey = (s: string) => { const m = s.match(FY_RE); return m ? `FY ${m[1]}–${m[2]}` : null; };

function wideSheetRows(page: GraphPage, cards: GraphCard[], trends: MetricTrend[]) {
  const metrics = cards.map((card) => ({ card, m: findTrendFor({ id: card.id, label: card.title }, trends) }));
  const years = [...new Set(metrics.flatMap(({ m }) => m?.years.map((y) => y.year) ?? []))].sort();
  if (!years.length) years.push("FY 2024–25", "FY 2025–26");
  const rows = metrics.map(({ card, m }, i) => {
    const values = years.map((year) => {
      const y = m?.years.find((p) => p.year === year);
      if (!y) return null;
      if (y.value === null) return y.note || "Not disclosed";
      return y.approximate ? `${y.value}+` : y.value;
    });
    return { section: page === "environmental" ? "Environment" : (SECTIONS[norm(card.title)] ?? "Social"), num: i + 1, label: m?.label ?? card.title, unit: m?.unit ?? "No.", values,
      sources: splitSources(m?.source ?? "", years), notes: m?.summary ?? "", chart: [m?.chartType ?? "bar", m?.polarity ?? "neutral", m?.percent ? "Yes" : "No"] };
  });
  return { years, rows };
}

export async function makeGraphWorkbook(page: GraphPage, cards: GraphCard[], trends: MetricTrend[]): Promise<ArrayBuffer> {
  const Excel = await excel();
  const wb = new Excel.Workbook();
  wb.creator = "Ramky Infrastructure";
  const name = page === "social" ? "Social" : "Environmental";
  const { years, rows } = wideSheetRows(page, cards, trends);
  const sheet = wb.addWorksheet(WIDE_SHEET, { views: [{ state: "frozen", ySplit: 4, xSplit: 3 }] });
  const headers = [...WIDE_LEAD, ...years, "Change", "% change", ...years.map((y) => `Source ${y}`), "Notes", ...CHART_COLS];
  const nYears = years.length, firstYear = 5, lastYear = 4 + nYears, changeCol = lastYear + 1;
  const col = (n: number) => sheet.getColumn(n).letter;
  sheet.addRow([`Ramky Infrastructure Limited – ${name} ESG data: ${years[0]} to ${years[nYears - 1]} (Standalone)`]);
  sheet.addRow(["Blue = reported figure (editable); black = formula. Blank or text (e.g. Not disclosed) = no figure that year, never zero. 50+ = approximate figure."]);
  sheet.addRow([]);
  sheet.addRow(headers);
  let lastSection = "";
  for (const r of rows) {
    if (r.section !== lastSection) { const sr = sheet.addRow([r.section]); sr.font = { name: "Arial", size: 11, bold: true, color: { argb: "FF166534" } }; sr.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDCFCE7" } }; lastSection = r.section; }
    const row = sheet.addRow([r.section, String(r.num), r.label, r.unit, ...r.values, null, null, ...r.sources, r.notes, ...r.chart]);
    const n = row.number;
    if (nYears >= 2) {
      const a = `${col(lastYear - 1)}${n}`, b = `${col(lastYear)}${n}`;
      row.getCell(changeCol).value = { formula: `IF(AND(ISNUMBER(${a}),ISNUMBER(${b})),${b}-${a},"–")` };
      row.getCell(changeCol + 1).value = { formula: `IF(AND(ISNUMBER(${a}),ISNUMBER(${b}),${a}<>0),(${b}-${a})/${a},"–")` };
      row.getCell(changeCol + 1).numFmt = "0.0%";
    }
    row.font = { name: "Arial", size: 11, color: { argb: "FF222222" } };
    for (let c = firstYear; c <= lastYear; c++) { const cell = row.getCell(c); cell.font = { name: "Arial", size: 11, color: { argb: "FF0000FF" } }; cell.numFmt = "#,##0.########"; }
    row.alignment = { vertical: "top", wrapText: true };
    const chartCol = changeCol + 2 + nYears + 1;
    row.getCell(chartCol).dataValidation = { type: "list", allowBlank: false, formulae: ['"bar,line"'], showErrorMessage: true, error: "Choose bar or line" };
    row.getCell(chartCol + 1).dataValidation = { type: "list", allowBlank: false, formulae: ['"higher,lower,neutral"'], showErrorMessage: true, error: "Choose higher, lower or neutral" };
    row.getCell(chartCol + 2).dataValidation = { type: "list", formulae: ['"Yes,No"'], showErrorMessage: true, error: "Choose Yes or No" };
  }
  sheet.getRow(1).font = { name: "Arial", size: 14, bold: true };
  sheet.getRow(2).font = { name: "Arial", size: 10, italic: true, color: { argb: "FF555555" } };
  const h = sheet.getRow(4);
  h.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFFFF" } }; h.height = 30; h.alignment = { vertical: "middle", wrapText: true };
  h.eachCell((cell) => { cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF166534" } }; });
  const widths = [26, 6, 44, 10, ...years.map(() => 16), 14, 12, ...years.map(() => 36), 60, 12, 12, 12];
  widths.forEach((w, i) => { sheet.getColumn(i + 1).width = w; });
  const help = wb.addWorksheet("Instructions");
  const instructions = [
    `${name} — graph data (RIL ESG Comparison layout)`,
    `Edit the ${WIDE_SHEET} sheet: one row per metric, one column per financial year. Keep the sheet name and the column headings in row 4.`,
    "Blue cells are reported figures. Enter plain numbers without commas or units. Percentages use 0–100 (98.5 means 98.5%). Zero is a real zero.",
    "Leave a year blank, or type text such as Not disclosed or Not tracked, when no figure exists — it is shown as unavailable, never as zero.",
    "Type a + after a number (e.g. 50+) for an approximate figure; no exact change is calculated for it.",
    "To add a year, insert a column before Change headed like FY 2026–27 and fill it for each metric. Change and % change compare the last two years and are not imported.",
    "Source FY columns: report page references for each year (optional). Notes = summary shown with the chart (optional).",
    "Keep the # (S.No) unchanged; it links each row to a figure card on the website, in the order shown in admin. Download a fresh sheet after adding, removing or reordering cards. Section rows are for reading only.",
    "Chart type (bar or line), Direction (higher, lower or neutral — which way is better) and Percentage (Yes or No) are chosen from the drop-down in each cell.",
    "Upload previews every included chart before saving. Saving replaces all years for included metrics only; other metrics and the other page are preserved.",
    "Save as .xlsx. Sheets downloaded earlier in the one-row-per-year format are still accepted.",
  ];
  help.getColumn(1).width = 115;
  instructions.forEach((s, i) => { const r = help.addRow([s]); r.font = { name: "Arial", size: i === 0 ? 16 : 11, bold: i === 0 }; r.alignment = { wrapText: true, vertical: "middle" }; r.height = i === 0 ? 34 : 36; });
  return await wb.xlsx.writeBuffer() as ArrayBuffer;
}

/** Convert RIL-layout rows (header row + metric rows) into the per-year rows validated by parseGraphRows. # (S.No) maps to the card order; a legacy Metric ID column still wins when present. */
export function wideToGraphRows(headers: GraphRow, rows: GraphRow[], cards: GraphCard[] = []): GraphRow[] {
  const h = headers.map((v) => text(v));
  const idx = (name: string) => h.findIndex((c) => norm(c) === norm(name));
  const need = ["#", "Data point", "Unit", "Notes", ...CHART_COLS];
  const missing = need.filter((n) => idx(n) < 0);
  if (missing.length) throw new Error(`Columns missing: ${missing.join(", ")}. Download the sample sheet and keep the headings in row 4.`);
  const yearCols = h.map((c, i) => ({ year: fyKey(c), i })).filter((y): y is { year: string; i: number } => !!y.year);
  if (!yearCols.length) throw new Error("No financial year columns found (headings like FY 2025–26)");
  if (new Set(yearCols.map((y) => y.year)).size !== yearCols.length) throw new Error("A financial year column appears twice");
  const sourceCols = h.map((c, i) => { const m = c.match(/^Source\s+(FY\s+\d{4}[–-]\d{2})$/i); const k = m?.[1] ? fyKey(m[1]) : null; return k ? { year: k, i } : null; }).filter((x): x is { year: string; i: number } => !!x);
  const legacySource = idx("Source"), titleIdx = idx("Chart title"), notesIdx = idx("Year notes"), idIdx = idx("Metric ID"), numIdx = idx("#");
  const out: GraphRow[] = [];
  for (const r of rows) {
    const label = text(r[idx("Data point")]), num = text(r[numIdx]);
    if (!label && !num) continue;
    const sn = /^\d+$/.test(num) ? Number(num) : NaN;
    const id = (idIdx >= 0 ? text(r[idIdx]) : "") || (Number.isInteger(sn) && sn >= 1 ? cards[sn - 1]?.id ?? `#${num}` : `#${num}`);
    const source = sourceCols.length ? sourceCols.map(({ year, i }) => ({ year, v: text(r[i]) })).filter((x) => x.v).map((x) => `${x.year}: ${x.v}`).join(" | ") : legacySource >= 0 ? text(r[legacySource]) : "";
    const yearNotes = new Map<string, string>();
    if (notesIdx >= 0) for (const part of text(r[notesIdx]).split("|")) {
      const m = part.trim().match(/^(FY\s+\d{4}[–-]\d{2})\s*:\s*(.*)$/);
      const k = m?.[1] ? fyKey(m[1]) : null;
      if (k && m?.[2]) yearNotes.set(k, m[2].trim());
    }
    for (const { year, i } of yearCols) {
      const raw = r[i];
      let value: GraphCell = null, note = yearNotes.get(year) ?? "", approx = false;
      if (typeof raw === "number") value = raw;
      else {
        const s = text(raw);
        const plus = s.match(/^([+-]?(?:\d+(?:\.\d*)?|\.\d+))\s*\+$/);
        if (plus?.[1]) { value = plus[1]; approx = true; note ||= `Reported as ${s.replace(/\s+/g, "")}`; }
        else if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(s)) value = s;
        else if (s) note ||= s;
      }
      out.push([id, label, year, value, note, approx ? "Yes" : "No", text(r[idx("Unit")]), titleIdx >= 0 ? text(r[titleIdx]) : "", text(r[idx("Chart type")]), text(r[idx("Direction")]), text(r[idx("Percentage")]), text(r[idx("Notes")]), source]);
    }
  }
  return out;
}

function sheetRows(sheet: import("exceljs").Worksheet, skipFormulas: boolean): GraphRow[] {
  if (sheet.rowCount > 5001 || sheet.columnCount > 40) throw new Error("Sheet exceeds the limit of 5,000 rows or 40 columns");
  const rows: GraphRow[] = [];
  for (let i = 1; i <= sheet.rowCount; i++) {
    const r: GraphRow = [];
    const row = sheet.getRow(i);
    for (let j = 1; j <= sheet.columnCount; j++) {
      const cell = row.getCell(j);
      const value = cell.value;
      if (value !== null && typeof value === "object") {
        if (skipFormulas && "formula" in value) { r.push(null); continue; }
        if (skipFormulas && "richText" in value) { r.push(value.richText.map((t) => t.text).join("")); continue; }
        throw new Error(`Row ${i}, column ${j}: use plain text or numbers, not formulas, merged cells or dates`);
      }
      if (cell.isMerged && !skipFormulas) throw new Error(`Row ${i}, column ${j}: merged cells are not accepted`);
      r.push(value == null ? null : value);
    }
    rows.push(r);
  }
  return rows;
}

export async function readGraphWorkbook(buffer: ArrayBuffer, cards: GraphCard[]): Promise<MetricTrend[]> {
  const Excel = await excel();
  const wb = new Excel.Workbook();
  await wb.xlsx.load(buffer);
  const wide = wb.getWorksheet(WIDE_SHEET);
  if (wide) {
    const all = sheetRows(wide, true);
    const hi = all.findIndex((r) => r.some((v) => norm(text(v)) === "datapoint") && r.some((v) => text(v) === "#"));
    if (hi < 0) throw new Error(`Heading row not found in "${WIDE_SHEET}". Download the sample sheet and keep its headings.`);
    const headers = all[hi] ?? [];
    return parseGraphRows([...GRAPH_COLUMNS], wideToGraphRows(headers, all.slice(hi + 1), cards), cards);
  }
  const sheet = wb.getWorksheet("Graph Data");
  if (!sheet) throw new Error(`Missing "${WIDE_SHEET}" sheet. Download the sample sheet first.`);
  const rows = sheetRows(sheet, false).map((r) => { while (r.length > GRAPH_COLUMNS.length && r.at(-1) === null) r.pop(); return r; });
  const headers = rows.shift();
  if (!headers) throw new Error("Empty sheet");
  return parseGraphRows(headers, rows, cards);
}
