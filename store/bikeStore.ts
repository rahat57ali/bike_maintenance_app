import { useSyncExternalStore } from "react";

import { BikeProfile, Entry, FuelLog, OilChange, ExpenseLog, NoteLog, Settings } from "@/store/types";

interface BikeState {
  hydrated: boolean;
  profile: BikeProfile;
  settings: Settings;
  fuelLogs: FuelLog[];
  oilChanges: OilChange[];
  expenses: ExpenseLog[];
  notes: NoteLog[];
  setHydrated: (value: boolean) => void;
  addFuelLog: (log: FuelLog) => void;
  addOilChange: (log: OilChange) => void;
  addExpense: (log: ExpenseLog) => void;
  addNote: (log: NoteLog) => void;
  updateFuelLog: (log: FuelLog) => void;
  updateOilChange: (log: OilChange) => void;
  updateExpense: (log: ExpenseLog) => void;
  updateNote: (log: NoteLog) => void;
  updateEntry: (entry: Entry) => void;
  deleteEntry: (type: Entry["type"], id: string) => void;
  updateProfile: (profile: Partial<BikeProfile>) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  reset: () => void;
}

const initialData = {
  profile: { company: "Atlas Honda" as const, color: "Red" as const, model: "Pridor", name: "Pridor", cc: 100, purchaseYear: "2022" },
  settings: { oilIntervalKm: 1500, reserveTankLitres: 1.5, tankCapacityLitres: 9.7 },
  fuelLogs: [] satisfies FuelLog[],
  oilChanges: [] satisfies OilChange[],
  expenses: [] satisfies ExpenseLog[],
  notes: [] satisfies NoteLog[],
};

type PersistedEntry = {
  [key: string]: unknown;
  id?: string;
  date?: string;
  loggedAt?: string;
  type?: Entry["type"] | "oil";
  odometerKm?: number;
  notes?: string;
};
type PersistedState = Partial<{
  profile: BikeProfile;
  settings: Settings;
  fuelLogs: PersistedEntry[];
  oilChanges: PersistedEntry[];
  expenses: PersistedEntry[];
  notes: PersistedEntry[];
}>;

let state: BikeState;
const listeners = new Set<() => void>();
const set = (update: Partial<BikeState> | ((current: BikeState) => Partial<BikeState>)) => {
  state = { ...state, ...(typeof update === "function" ? update(state) : update) };
  listeners.forEach((listener) => listener());
};

const toDateOnly = (value?: string) => {
  if (!value) return getTodayDate();
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return getTodayDate();
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
};

export const getTodayDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const byDateDesc = <T extends { date: string; id: string }>(items: T[]) =>
  [...items].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    return dateDiff || b.id.localeCompare(a.id);
  });

const insertByDateDesc = <T extends { date: string; id: string }>(items: T[], item: T) => byDateDesc([item, ...items.filter((current) => current.id !== item.id)]);

const normalizeFuelLog = (item: PersistedEntry): FuelLog => ({
  id: item.id || `${Date.now()}`,
  type: "fuel",
  odometerKm: Number(item.odometerKm) || 0,
  pricePerLitre: Number(item.pricePerLitre) || 0,
  litres: Number(item.litres) || 0,
  totalCost: Number(item.totalCost) || 0,
  date: toDateOnly(item.date || item.loggedAt),
  loggedAt: item.loggedAt,
});

const normalizeOilChange = (item: PersistedEntry): OilChange => ({
  id: item.id || `${Date.now()}`,
  type: "oil_change",
  odometerKm: Number(item.odometerKm) || 0,
  oilBrand: typeof item.oilBrand === "string" ? item.oilBrand : undefined,
  notes: item.notes,
  date: toDateOnly(item.date || item.loggedAt),
  loggedAt: item.loggedAt,
});

const normalizeExpense = (item: PersistedEntry): ExpenseLog => ({
  id: item.id || `${Date.now()}`,
  type: "expense",
  odometerKm: Number(item.odometerKm) || 0,
  category: isExpenseCategory(item.category) ? item.category : "Other",
  amount: Number(item.amount) || 0,
  notes: item.notes,
  date: toDateOnly(item.date || item.loggedAt),
  loggedAt: item.loggedAt,
});

const normalizeNote = (item: PersistedEntry): NoteLog => ({
  id: item.id || `${Date.now()}`,
  type: "note",
  odometerKm: item.odometerKm === undefined ? undefined : Number(item.odometerKm) || undefined,
  notes: item.notes || "",
  date: toDateOnly(item.date || item.loggedAt),
  loggedAt: item.loggedAt,
});

function isExpenseCategory(value: unknown): value is ExpenseLog["category"] {
  return value === "Parts" || value === "Repair" || value === "Wash" || value === "Tyres" || value === "Other";
}

export function normalizeStoredState(parsed: PersistedState) {
  return {
    profile: { ...initialData.profile, ...(parsed.profile || {}) },
    settings: { ...initialData.settings, ...(parsed.settings || {}) },
    fuelLogs: byDateDesc((parsed.fuelLogs || []).map(normalizeFuelLog).filter(isValidFuelLog)),
    oilChanges: byDateDesc((parsed.oilChanges || []).map(normalizeOilChange)),
    expenses: byDateDesc((parsed.expenses || []).map(normalizeExpense)),
    notes: byDateDesc((parsed.notes || []).map(normalizeNote)),
  };
}

function isValidFuelLog(log: FuelLog) {
  return log.type === "fuel" && log.odometerKm > 0 && log.litres > 0 && log.pricePerLitre > 0 && log.totalCost > 0;
}

state = {
  ...initialData,
  hydrated: false,
  setHydrated: (hydrated) => set({ hydrated }),
  addFuelLog: (log) => set((state) => ({ fuelLogs: insertByDateDesc(state.fuelLogs, log) })),
  addOilChange: (log) => set((state) => ({ oilChanges: insertByDateDesc(state.oilChanges, log) })),
  addExpense: (log) => set((state) => ({ expenses: insertByDateDesc(state.expenses, log) })),
  addNote: (log) => set((state) => ({ notes: insertByDateDesc(state.notes, log) })),
  updateFuelLog: (log) => set((state) => ({ fuelLogs: insertByDateDesc(state.fuelLogs, log) })),
  updateOilChange: (log) => set((state) => ({ oilChanges: insertByDateDesc(state.oilChanges, log) })),
  updateExpense: (log) => set((state) => ({ expenses: insertByDateDesc(state.expenses, log) })),
  updateNote: (log) => set((state) => ({ notes: insertByDateDesc(state.notes, log) })),
  updateEntry: (entry) => {
    if (entry.type === "fuel") state.updateFuelLog(entry);
    else if (entry.type === "oil_change") state.updateOilChange(entry);
    else if (entry.type === "expense") state.updateExpense(entry);
    else state.updateNote(entry);
  },
  deleteEntry: (type, id) =>
    set((state) => {
      if (type === "fuel") return { fuelLogs: state.fuelLogs.filter((item) => item.id !== id) };
      if (type === "oil_change") return { oilChanges: state.oilChanges.filter((item) => item.id !== id) };
      if (type === "expense") return { expenses: state.expenses.filter((item) => item.id !== id) };
      return { notes: state.notes.filter((item) => item.id !== id) };
    }),
  updateProfile: (profile) => set((state) => ({ profile: { ...state.profile, ...profile } })),
  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),
  reset: () => set({ ...initialData, fuelLogs: [], oilChanges: [], expenses: [], notes: [] }),
};

export function useBikeStore<T>(selector: (current: BikeState) => T): T {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => selector(state),
    () => selector(state)
  );
}

useBikeStore.getState = () => state;
useBikeStore.setState = (update: Partial<BikeState>) => set(update);
useBikeStore.subscribe = (listener: (current: BikeState) => void) => {
  const wrapped = () => listener(state);
  listeners.add(wrapped);
  return () => {
    listeners.delete(wrapped);
  };
};
