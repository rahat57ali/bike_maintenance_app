export interface FuelLog {
  id: string;
  odometerKm: number;
  pricePerLitre: number;
  litres: number;
  totalCost: number;
  loggedAt: string;
}

export interface OilChange {
  id: string;
  odometerKm: number;
  oilBrand?: string;
  notes?: string;
  loggedAt: string;
}

export interface ExpenseLog {
  id: string;
  odometerKm: number;
  category: "Parts" | "Repair" | "Wash" | "Tyres" | "Other";
  amount: number;
  notes?: string;
  loggedAt: string;
}

export interface NoteLog {
  id: string;
  odometerKm?: number;
  notes: string;
  loggedAt: string;
}

export interface BikeProfile {
  name: string;
  cc: number;
  purchaseYear: string;
}

export interface Settings {
  oilIntervalKm: number;
  tankCapacityLitres: number;
}

export type Entry =
  | ({ type: "fuel" } & FuelLog)
  | ({ type: "oil" } & OilChange)
  | ({ type: "expense" } & ExpenseLog)
  | ({ type: "note" } & NoteLog);
