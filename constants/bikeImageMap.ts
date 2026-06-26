import { ImageSourcePropType } from "react-native";

import { bikeCatalog, BikeColor, BikeCompany } from "@/constants/bikeCatalog";

const fallbackBikeImage = require("../assets/bike/pridor-hero.png");

const bikeImageMap: Record<string, ImageSourcePropType> = {
  "honda/cb150f-black": require("../assets/bikes/honda/cb150f-black.png"),
  "honda/cb150f-red": require("../assets/bikes/honda/cb150f-red.png"),
  "honda/cd70-dream-red": require("../assets/bikes/honda/cd-70-dream-red.png"),
  "honda/cd70-dream-silver": require("../assets/bikes/honda/cd-70-dream-silver-removebg-preview.png"),
  "honda/pridor-red": require("../assets/bikes/honda/pridor-red.png"),
};

export const bikeImagePathMap = Object.fromEntries(
  Object.entries(bikeCatalog).flatMap(([company, models]) =>
    models.flatMap((model) =>
      model.colors.map((color) => {
        const key = getBikeImageKey(company as BikeCompany, model.model, color);
        return [key, `/assets/bikes/${key}.png`];
      })
    )
  )
) as Record<string, string>;

export function getBikeImage(company?: BikeCompany, model?: string, color?: BikeColor) {
  return bikeImageMap[getBikeImageKey(company, model, color)] || fallbackBikeImage;
}

export function getBikeImageKey(company?: BikeCompany, model?: string, color?: BikeColor) {
  return `${companySlug(company)}/${modelSlug(model)}-${slug(color)}`;
}

function companySlug(company?: BikeCompany) {
  if (company === "Atlas Honda") return "honda";
  if (company === "Suzuki Pakistan") return "suzuki";
  if (company === "Yamaha Pakistan") return "yamaha";
  return "";
}

function slug(value?: string) {
  return (value || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function modelSlug(value?: string) {
  return slug(value).replace(/([a-z])-([0-9])/g, "$1$2");
}
