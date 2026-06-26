import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as XLSX from "xlsx";

import { STORAGE_KEY } from "@/constants/storage";
import { normalizeStoredState, useBikeStore } from "@/store/bikeStore";
import { Entry, ExpenseLog, FuelLog, NoteLog, OilChange } from "@/store/types";

const sheetName = "farazio_moto_data";
const headers = ["date", "type", "odometer", "price_per_litre", "litres_filled", "total_cost", "oil_brand", "expense_category", "notes"] as const;
type ImportResult = { added: number; skipped: number; validRows: number };
type PersistedData = {
  expenses: ExpenseLog[];
  fuelLogs: FuelLog[];
  notes: NoteLog[];
  oilChanges: OilChange[];
  profile: ReturnType<typeof useBikeStore.getState>["profile"];
  settings: ReturnType<typeof useBikeStore.getState>["settings"];
};

export async function importWorkbook(uri: string): Promise<ImportResult> {
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const workbook = XLSX.read(base64, { type: "base64" });
  const sheet = workbook.Sheets[sheetName];
  if (!sheet) throw new Error(`Invalid file format. Sheet '${sheetName}' not found.`);

  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { blankrows: false, defval: undefined, header: 1, raw: false });
  const importedEntries = rows.slice(1).map(parseRow);
  const validEntries = importedEntries.filter((entry): entry is Entry => Boolean(entry));
  const skippedInvalid = importedEntries.length - validEntries.length;
  if (!validEntries.length) return { added: 0, skipped: skippedInvalid, validRows: 0 };

  const existing = await readPersistedData();
  const existingEntries = getAllEntries(existing);
  const existingKeys = new Set(existingEntries.map(dedupeKey));
  const additions: Entry[] = [];

  for (const entry of validEntries) {
    const key = dedupeKey(entry);
    if (existingKeys.has(key)) continue;
    existingKeys.add(key);
    additions.push(entry);
  }

  const nextData: PersistedData = {
    ...existing,
    expenses: byDateDesc([...existing.expenses, ...additions.filter((entry): entry is ExpenseLog => entry.type === "expense")]),
    fuelLogs: byDateDesc([...existing.fuelLogs, ...additions.filter((entry): entry is FuelLog => entry.type === "fuel")]),
    notes: byDateDesc([...existing.notes, ...additions.filter((entry): entry is NoteLog => entry.type === "note")]),
    oilChanges: byDateDesc([...existing.oilChanges, ...additions.filter((entry): entry is OilChange => entry.type === "oil_change")]),
  };

  await persistData(nextData);
  return { added: additions.length, skipped: skippedInvalid + (validEntries.length - additions.length), validRows: validEntries.length };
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
  const base64 = XLSX.write(workbook, { bookType: "xlsx", type: "base64" });
  const outputDirectory = FileSystem.cacheDirectory || FileSystem.documentDirectory;
  if (!outputDirectory) throw new Error("Export failed. Please try again.");
  const fileUri = `${outputDirectory}farazio_moto_${today()}.xlsx`;

  await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(fileUri, {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    UTI: "org.openxmlformats.spreadsheetml.sheet",
  });
  return { exported: true as const };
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

function parseRow(row: unknown[]): Entry | undefined {
  const date = cell(row[0]);
  const type = cell(row[1]);
  const odometer = numberCell(row[2]);
  const pricePerLitre = numberCell(row[3]);
  const litresFilled = numberCell(row[4]);
  const totalCost = numberCell(row[5]);
  const oilBrand = cell(row[6]);
  const expenseCategory = cell(row[7]);
  const notes = cell(row[8]);

  if (!isValidDate(date) || !isEntryType(type)) return undefined;

  const base = { date, id: makeId(), loggedAt: undefined };
  if (type === "fuel") {
    if (!odometer || !pricePerLitre || !litresFilled) return undefined;
    return {
      ...base,
      litres: litresFilled,
      odometerKm: Math.trunc(odometer),
      pricePerLitre,
      totalCost: Math.trunc(totalCost || pricePerLitre * litresFilled),
      type,
    };
  }
  if (type === "oil_change") {
    if (!odometer || !oilBrand) return undefined;
    return {
      ...base,
      odometerKm: Math.trunc(odometer),
      oilBrand: oilBrand || undefined,
      notes: notes || undefined,
      type,
    };
  }
  if (type === "expense") {
    if (!odometer || !totalCost || !isExpenseCategory(expenseCategory)) return undefined;
    return {
      ...base,
      amount: Math.trunc(totalCost),
      category: expenseCategory,
      odometerKm: Math.trunc(odometer),
      notes: notes || undefined,
      type,
    };
  }
  if (!notes) return undefined;
  return {
    ...base,
    notes: notes || "",
    odometerKm: odometer ? Math.trunc(odometer) : undefined,
    type,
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
