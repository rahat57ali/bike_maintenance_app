export type BikeCompany = "Atlas Honda" | "Suzuki Pakistan" | "Yamaha Pakistan";
export type BikeColor =
  | "Red"
  | "Black"
  | "Blue"
  | "Silver"
  | "Grey"
  | "Gold"
  | "Green"
  | "Orange"
  | "Metallic Blue"
  | "Metallic Black"
  | "Matt Dark Gray"
  | "Matt Orange";

export type BikeModel = {
  colors: BikeColor[];
  model: string;
  reserveTankLitres: number;
  tankCapacityLitres: number;
};

export const colorHexMap: Record<BikeColor, string> = {
  Red: "#C0392B",
  Black: "#1A1A1A",
  Blue: "#1A5276",
  Silver: "#A8A9AD",
  Grey: "#717D7E",
  Gold: "#D4AC0D",
  Green: "#1E8449",
  Orange: "#CA6F1E",
  "Metallic Blue": "#1A5276",
  "Metallic Black": "#1A1A1A",
  "Matt Dark Gray": "#717D7E",
  "Matt Orange": "#CA6F1E",
};

export const bikeCatalog: Record<BikeCompany, BikeModel[]> = {
  "Atlas Honda": [
    { model: "CD 70", tankCapacityLitres: 8.5, reserveTankLitres: 1.0, colors: ["Red", "Black", "Blue"] },
    { model: "CD 70 Dream", tankCapacityLitres: 8.6, reserveTankLitres: 1.0, colors: ["Red", "Black", "Silver"] },
    { model: "Pridor", tankCapacityLitres: 9.7, reserveTankLitres: 1.5, colors: ["Red", "Black", "Blue"] },
    { model: "CG 125", tankCapacityLitres: 9.2, reserveTankLitres: 2.0, colors: ["Red", "Black", "Blue"] },
    { model: "CG 125S", tankCapacityLitres: 9.2, reserveTankLitres: 2.0, colors: ["Red", "Black"] },
    { model: "CG 125S Gold", tankCapacityLitres: 9.2, reserveTankLitres: 2.0, colors: ["Red", "Black"] },
    { model: "CB 125F", tankCapacityLitres: 12.2, reserveTankLitres: 2.1, colors: ["Red", "Blue"] },
    { model: "CB 150F", tankCapacityLitres: 13.0, reserveTankLitres: 1.4, colors: ["Red", "Black", "Silver"] },
  ],
  "Suzuki Pakistan": [
    { model: "GD 110S", tankCapacityLitres: 9.0, reserveTankLitres: 1.5, colors: ["Red", "Black", "Grey", "Blue"] },
    { model: "GS 150", tankCapacityLitres: 12.0, reserveTankLitres: 2.0, colors: ["Red", "Black"] },
    { model: "GR 150", tankCapacityLitres: 12.5, reserveTankLitres: 2.1, colors: ["Red", "Black"] },
    { model: "GSX 125", tankCapacityLitres: 14.2, reserveTankLitres: 2.0, colors: ["Red", "Black", "Blue"] },
  ],
  "Yamaha Pakistan": [
    { model: "YB 125Z", tankCapacityLitres: 13.0, reserveTankLitres: 1.5, colors: ["Red", "Black"] },
    { model: "YB 125Z-DX", tankCapacityLitres: 13.0, reserveTankLitres: 1.5, colors: ["Red", "Black", "Metallic Blue"] },
    { model: "YBR 125", tankCapacityLitres: 13.0, reserveTankLitres: 1.5, colors: ["Red", "Black", "Blue"] },
    { model: "YBR 125G", tankCapacityLitres: 13.0, reserveTankLitres: 1.5, colors: ["Metallic Black", "Matt Dark Gray", "Matt Orange"] },
  ],
};

export const bikeCompanies = Object.keys(bikeCatalog) as BikeCompany[];
