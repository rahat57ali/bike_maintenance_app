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
  deleteEntry: (type: Entry["type"], id: string) => void;
  updateProfile: (profile: Partial<BikeProfile>) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  reset: () => void;
}

const initialData = {
  profile: { name: "Honda CD70 Pridor", cc: 100, purchaseYear: "2022" },
  settings: { oilIntervalKm: 1500, tankCapacityLitres: 3.8 },
  fuelLogs: [] satisfies FuelLog[],
  oilChanges: [] satisfies OilChange[],
  expenses: [] satisfies ExpenseLog[],
  notes: [] satisfies NoteLog[],
};

let state: BikeState;
const listeners = new Set<() => void>();
const set = (update: Partial<BikeState> | ((current: BikeState) => Partial<BikeState>)) => {
  state = { ...state, ...(typeof update === "function" ? update(state) : update) };
  listeners.forEach((listener) => listener());
};

state = {
  ...initialData,
  hydrated: false,
  setHydrated: (hydrated) => set({ hydrated }),
  addFuelLog: (log) => set((state) => ({ fuelLogs: [log, ...state.fuelLogs] })),
  addOilChange: (log) => set((state) => ({ oilChanges: [log, ...state.oilChanges] })),
  addExpense: (log) => set((state) => ({ expenses: [log, ...state.expenses] })),
  addNote: (log) => set((state) => ({ notes: [log, ...state.notes] })),
  deleteEntry: (type, id) =>
    set((state) => {
      if (type === "fuel") return { fuelLogs: state.fuelLogs.filter((item) => item.id !== id) };
      if (type === "oil") return { oilChanges: state.oilChanges.filter((item) => item.id !== id) };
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
