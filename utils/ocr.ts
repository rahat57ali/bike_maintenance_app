export interface ParsedScan {
  odometer?: number;
  pricePerLitre?: number;
  litres?: number;
}

export function parseScanText(text: string): ParsedScan {
  const values = (text.replace(/,/g, ".").match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  return {
    odometer: [...values].reverse().find((value) => value >= 1000 && value <= 999999),
    pricePerLitre: values.find((value) => value >= 100 && value <= 1000),
    litres: values.find((value) => value > 0 && value <= 30),
  };
}
