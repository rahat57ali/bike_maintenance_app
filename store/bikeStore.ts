import { useSyncExternalStore } from "react";

import { BikeProfile, Entry, FuelLog, OilChange, Settings } from "@/store/types";

interface BikeState {
  hydrated: boolean;
  profile: BikeProfile;
  settings: Settings;
  fuelLogs: FuelLog[];
  oilChanges: OilChange[];
  setHydrated: (value: boolean) => void;
  addFuelLog: (log: FuelLog) => void;
  addOilChange: (log: OilChange) => void;
  deleteEntry: (type: Entry["type"], id: string) => void;
  updateProfile: (profile: Partial<BikeProfile>) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  reset: () => void;
}

const initialData = {
  profile: { name: "Honda CD70 Pridor", cc: 100, purchaseYear: "2022" },
  settings: { oilIntervalKm: 1500, tankCapacityLitres: 3.8 },
  fuelLogs: [
    { id: "f3", odometerKm: 3420, pricePerLitre: 275, litres: 4.4, totalCost: 1210, loggedAt: "2026-06-14T10:00:00.000Z" },
    { id: "f2", odometerKm: 3264, pricePerLitre: 273, litres: 4.2, totalCost: 1146.6, loggedAt: "2026-06-07T10:00:00.000Z" },
    { id: "f1", odometerKm: 3100, pricePerLitre: 271, litres: 4.1, totalCost: 1111.1, loggedAt: "2026-05-30T10:00:00.000Z" },
  ] satisfies FuelLog[],
  oilChanges: [
    { id: "o1", odometerKm: 3080, oilBrand: "Mobil 4T 10W-40", notes: "Filter cleaned", loggedAt: "2026-06-01T10:00:00.000Z" },
  ] satisfies OilChange[],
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
  deleteEntry: (type, id) =>
    set((state) =>
      type === "fuel"
        ? { fuelLogs: state.fuelLogs.filter((item) => item.id !== id) }
        : { oilChanges: state.oilChanges.filter((item) => item.id !== id) }
    ),
  updateProfile: (profile) => set((state) => ({ profile: { ...state.profile, ...profile } })),
  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),
  reset: () => set({ ...initialData, fuelLogs: [], oilChanges: [] }),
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
