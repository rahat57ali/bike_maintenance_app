import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

import { STORAGE_KEY } from "@/constants/storage";
import { normalizeStoredState, useBikeStore } from "@/store/bikeStore";
import { Entry, ExpenseLog, FuelLog, NoteLog, OilChange } from "@/store/types";

const sheetName = "farazio_moto_data";
const headers = ["date", "type", "odometer", "price_per_litre", "litres_filled", "total_cost", "oil_brand", "expense_category", "notes"] as const;
const ignoredHeaders = ["row_number", "date", "type", "odometer", "reason"] as const;

export type ImportIssue = {
  date: string;
  odometer: string;
  reason: ImportReason;
  rowNumber: number;
  type: string;
};
export type ImportReason =
  | "Invalid or missing date (expected YYYY-MM-DD)"
  | "Missing or invalid type (expected fuel / oil_change / expense / note)"
  | "Missing odometer value"
  | "Duplicate entry (date + type + odometer already exists)"
  | "Price per litre missing or non-numeric"
  | "Litres filled missing or non-numeric";
export type ImportProgress = {
  current: number;
  detected: number;
  duplicates: number;
  ignored: number;
  imported: number;
  total: number;
};
export type ImportResult = ImportProgress & {
  duplicateRows: ImportIssue[];
  ignoredRows: ImportIssue[];
  validRows: number;
};

type ParsedRow = { entry?: Entry; issue?: ImportIssue };
type PersistedData = {
  expenses: ExpenseLog[];
  fuelLogs: FuelLog[];
  notes: NoteLog[];
  oilChanges: OilChange[];
  profile: ReturnType<typeof useBikeStore.getState>["profile"];
  settings: ReturnType<typeof useBikeStore.getState>["settings"];
};

export async function importWorkbook(uri: string, onProgress?: (progress: ImportProgress) => void): Promise<ImportResult> {
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const workbook = XLSX.read(base64, { type: "base64" });
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Invalid file format. Sheet '${sheetName}' not found.`);

  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { blankrows: false, defval: undefined, header: 1, raw: false }).slice(1);
  const existing = await readPersistedData();
  const existingKeys = new Set(getAllEntries(existing).map(dedupeKey));
  const additions: Entry[] = [];
  const ignoredRows: ImportIssue[] = [];
  const duplicateRows: ImportIssue[] = [];
  const progress: ImportProgress = { current: 0, detected: rows.length, duplicates: 0, ignored: 0, imported: 0, total: rows.length };

  onProgress?.(progress);
  for (const [index, row] of rows.entries()) {
    const rowNumber = index + 2;
    const parsed = parseRow(row, rowNumber);
    progress.current = index + 1;

    if (parsed.issue) {
      ignoredRows.push(parsed.issue);
      progress.ignored += 1;
    } else if (parsed.entry) {
      const key = dedupeKey(parsed.entry);
      if (existingKeys.has(key)) {
        const issue = makeIssue(row, rowNumber, "Duplicate entry (date + type + odometer already exists)");
        duplicateRows.push(issue);
        progress.duplicates += 1;
      } else {
        existingKeys.add(key);
        additions.push(parsed.entry);
        progress.imported += 1;
      }
    }

    onProgress?.({ ...progress });
    await delay(8);
  }

  if (additions.length) {
    const nextData: PersistedData = {
      ...existing,
      expenses: byDateDesc([...existing.expenses, ...additions.filter((entry): entry is ExpenseLog => entry.type === "expense")]),
      fuelLogs: byDateDesc([...existing.fuelLogs, ...additions.filter((entry): entry is FuelLog => entry.type === "fuel")]),
      notes: byDateDesc([...existing.notes, ...additions.filter((entry): entry is NoteLog => entry.type === "note")]),
      oilChanges: byDateDesc([...existing.oilChanges, ...additions.filter((entry): entry is OilChange => entry.type === "oil_change")]),
    };
    await persistData(nextData);
  }

  return { ...progress, duplicateRows, ignoredRows, validRows: additions.length + duplicateRows.length };
}

export async function exportWorkbook() {
  const data = await readPersistedData();
  const entries = getAllEntries(data).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  if (!entries.length) return { exported: false, reason: "empty" as const };

  const rows = [
    [...headers],
    ...entries.map((entry) => {
      if (entry.type === "fuel") return [entry.date, entry.type, entry.odometerKm, entry.pricePerLitre, entry.litres, Math.round(entry.totalCost), undefined, undefined, undefined];
      if (entry.type === "oil_change") return [entry.date, entry.type, entry.odometerKm, undefined, undefined, undefined, entry.oilBrand || undefined, undefined, entry.notes || undefined];
      if (entry.type === "expense") return [entry.date, entry.type, entry.odometerKm, undefined, undefined, Math.round(entry.amount), undefined, entry.category, entry.notes || undefined];
      return [entry.date, entry.type, entry.odometerKm, undefined, undefined, undefined, undefined, undefined, entry.notes || undefined];
    }),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  await shareWorkbook(workbook, `farazio_moto_${today()}.xlsx`);
  return { exported: true as const };
}

export async function exportIgnoredRows(rows: ImportIssue[]) {
  const worksheet = XLSX.utils.aoa_to_sheet([
    [...ignoredHeaders],
    ...rows.map((row) => [row.rowNumber, row.date || undefined, row.type || undefined, row.odometer || undefined, row.reason]),
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "ignored_rows");
  await shareWorkbook(workbook, `farazio_moto_ignored_${today()}.xlsx`);
}

async function shareWorkbook(workbook: XLSX.WorkBook, filename: string) {
  const base64 = XLSX.write(workbook, { bookType: "xlsx", type: "base64" });
  const outputDirectory = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!outputDirectory) throw new Error("Export failed. Please try again.");
  const fileUri = `${outputDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(fileUri, {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    UTI: "org.openxmlformats.spreadsheetml.sheet",
  });
}

async function readPersistedData(): Promise<PersistedData> {
  const stored = await AsyncStorage.getItem(STORAGE_KEY);
  const parsed = stored ? JSON.parse(stored) : {};
  const normalized = normalizeStoredState(parsed);
  return {
    expenses: normalized.expenses,
    fuelLogs: normalized.fuelLogs,
    notes: normalized.notes,
    oilChanges: normalized.oilChanges,
    profile: normalized.profile,
    settings: normalized.settings,
  };
}

async function persistData(data: PersistedData) {
  const payload = {
    expenses: data.expenses,
    fuelLogs: data.fuelLogs,
    notes: data.notes,
    oilChanges: data.oilChanges,
    profile: data.profile,
    settings: data.settings,
  };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  useBikeStore.setState(payload);
}

function parseRow(row: unknown[], rowNumber: number): ParsedRow {
  const date = cell(row[0]);
  const type = cell(row[1]);
  const odometer = numberCell(row[2]);
  const pricePerLitre = numberCell(row[3]);
  const litresFilled = numberCell(row[4]);
  const totalCost = numberCell(row[5]);
  const oilBrand = cell(row[6]);
  const expenseCategory = cell(row[7]);
  const notes = cell(row[8]);

  if (!isValidDate(date)) return { issue: makeIssue(row, rowNumber, "Invalid or missing date (expected YYYY-MM-DD)") };
  if (!isEntryType(type)) return { issue: makeIssue(row, rowNumber, "Missing or invalid type (expected fuel / oil_change / expense / note)") };

  const base = { date, id: makeId(), loggedAt: undefined };
  if (type === "fuel") {
    if (!odometer) return { issue: makeIssue(row, rowNumber, "Missing odometer value") };
    if (!pricePerLitre) return { issue: makeIssue(row, rowNumber, "Price per litre missing or non-numeric") };
    if (!litresFilled) return { issue: makeIssue(row, rowNumber, "Litres filled missing or non-numeric") };
    return {
      entry: {
        ...base,
        litres: litresFilled,
        odometerKm: Math.trunc(odometer),
        pricePerLitre,
        totalCost: Math.trunc(totalCost || pricePerLitre * litresFilled),
        type,
      },
    };
  }
  if (type === "oil_change") {
    if (!odometer) return { issue: makeIssue(row, rowNumber, "Missing odometer value") };
    return {
      entry: {
        ...base,
        odometerKm: Math.trunc(odometer),
        oilBrand: oilBrand || undefined,
        notes: notes || undefined,
        type,
      },
    };
  }
  if (type === "expense") {
    if (!odometer) return { issue: makeIssue(row, rowNumber, "Missing odometer value") };
    return {
      entry: {
        ...base,
        amount: Math.trunc(totalCost || 0),
        category: isExpenseCategory(expenseCategory) ? expenseCategory : "Other",
        odometerKm: Math.trunc(odometer),
        notes: notes || undefined,
        type,
      },
    };
  }
  return {
    entry: {
      ...base,
      notes: notes || "",
      odometerKm: odometer ? Math.trunc(odometer) : undefined,
      type,
    },
  };
}

function makeIssue(row: unknown[], rowNumber: number, reason: ImportReason): ImportIssue {
  return {
    date: cell(row[0]),
    odometer: cell(row[2]),
    reason,
    rowNumber,
    type: cell(row[1]),
  };
}

function getAllEntries(data: Pick<PersistedData, "expenses" | "fuelLogs" | "notes" | "oilChanges">): Entry[] {
  return [...data.fuelLogs, ...data.oilChanges, ...data.expenses, ...data.notes];
}

function byDateDesc<T extends { date: string; id: string }>(items: T[]) {
  return [...items].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

function dedupeKey(entry: Entry) {
  return `${entry.date}|${entry.type}|${entry.odometerKm || 0}`;
}

function cell(value: unknown) {
  return value === undefined || value === null ? "" : String(value).trim();
}

function numberCell(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function isEntryType(value: string): value is Entry["type"] {
  return value === "fuel" || value === "oil_change" || value === "expense" || value === "note";
}

function isExpenseCategory(value: string): value is ExpenseLog["category"] {
  return value === "Parts" || value === "Repair" || value === "Wash" || value === "Tyres" || value === "Other";
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
