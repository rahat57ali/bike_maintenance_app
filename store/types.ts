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

export interface BikeProfile {
  name: string;
  cc: number;
  purchaseYear: string;
}

export interface Settings {
  oilIntervalKm: number;
  tankCapacityLitres: number;
}

export type Entry = ({ type: "fuel" } & FuelLog) | ({ type: "oil" } & OilChange);
