import type { BikeColor, BikeCompany } from "@/constants/bikeCatalog";

export type EntryType = "fuel" | "oil_change" | "expense" | "note";

interface BaseEntry {
  id: string;
  date: string;
  loggedAt?: string;
}

export interface FuelLog extends BaseEntry {
  type: "fuel";
  odometerKm: number;
  pricePerLitre: number;
  litres: number;
  totalCost: number;
}

export interface OilChange extends BaseEntry {
  type: "oil_change";
  odometerKm: number;
  oilBrand?: string;
  notes?: string;
}

export interface ExpenseLog extends BaseEntry {
  type: "expense";
  odometerKm: number;
  category: "Parts" | "Repair" | "Wash" | "Tyres" | "Other";
  amount: number;
  notes?: string;
}

export interface NoteLog extends BaseEntry {
  type: "note";
  odometerKm?: number;
  notes: string;
}

export interface BikeProfile {
  company?: BikeCompany;
  color?: BikeColor;
  model?: string;
  name: string;
  cc: number;
  purchaseYear: string;
}

export interface Settings {
  oilIntervalKm: number;
  reserveTankLitres: number;
  tankCapacityLitres: number;
}

export type Entry = FuelLog | OilChange | ExpenseLog | NoteLog;
