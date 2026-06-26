import { ImageSourcePropType } from "react-native";

import { BikeColor, BikeCompany } from "@/constants/bikeCatalog";

const fallbackBikeImage = require("../assets/bikes/honda/pridor-red.png");

const bikeImageMap: Record<string, ImageSourcePropType> = {
  "honda/cb125f-blue": require("../assets/bikes/honda/cb125f-blue.png"),
  "honda/cb125f-red": require("../assets/bikes/honda/cb125f-red.png"),
  "honda/cb150f-black": require("../assets/bikes/honda/cb150f-black.png"),
  "honda/cb150f-blue": require("../assets/bikes/honda/cb150f-blue.png"),
  "honda/cb150f-red": require("../assets/bikes/honda/cb150f-red.png"),
  "honda/cb150f-silver": require("../assets/bikes/honda/cb150f-silver.png"),
  "honda/cd70-dream-black": require("../assets/bikes/honda/cd70-dream-black.png"),
  "honda/cd70-dream-red": require("../assets/bikes/honda/cd70-dream-red.png"),
  "honda/cd70-dream-silver": require("../assets/bikes/honda/cd70-dream-silver.png"),
  "honda/cg125-black": require("../assets/bikes/honda/cg125-black.png"),
  "honda/cg125-blue": require("../assets/bikes/honda/cg125-blue.png"),
  "honda/cg125-red": require("../assets/bikes/honda/cg125-red.png"),
  "honda/cg125s-black": require("../assets/bikes/honda/cg125s-black.png"),
  "honda/cg125s-red": require("../assets/bikes/honda/cg125s-red.png"),
  "honda/pridor-black": require("../assets/bikes/honda/pridor-black.png"),
  "honda/pridor-blue": require("../assets/bikes/honda/pridor-blue.png"),
  "honda/pridor-red": require("../assets/bikes/honda/pridor-red.png"),
  "suzuki/gd110s-black": require("../assets/bikes/suzuki/gd110s-black.png"),
  "suzuki/gd110s-blue": require("../assets/bikes/suzuki/gd110s-blue.png"),
  "suzuki/gd110s-red": require("../assets/bikes/suzuki/gd110s-red.png"),
  "suzuki/gr150-black": require("../assets/bikes/suzuki/gr150-black.png"),
  "suzuki/gr150-red": require("../assets/bikes/suzuki/gr150-red.png"),
  "suzuki/gs150-black": require("../assets/bikes/suzuki/gs150-black.png"),
  "suzuki/gsx125-black": require("../assets/bikes/suzuki/gsx125-black.png"),
  "suzuki/gsx125-blue": require("../assets/bikes/suzuki/gsx125-blue.png"),
  "suzuki/gsx125-red": require("../assets/bikes/suzuki/gsx125-red.png"),
  "yamaha/yb125z-black": require("../assets/bikes/yamaha/yb125z-black.png"),
  "yamaha/yb125z-red": require("../assets/bikes/yamaha/yb125z-red.png"),
  "yamaha/yb125z-dx-black": require("../assets/bikes/yamaha/yb125z-dx-black.png"),
  "yamaha/yb125z-dx-red": require("../assets/bikes/yamaha/yb125z-dx-red.png"),
  "yamaha/ybr125-black": require("../assets/bikes/yamaha/ybr125-black.png"),
  "yamaha/ybr125g-matt-dark-gray": require("../assets/bikes/yamaha/ybr125g-matt-dark-gray.png"),
  "yamaha/ybr125g-matt-orange": require("../assets/bikes/yamaha/ybr125g-matt-orange.png"),
  "yamaha/ybr125g-metallic-black": require("../assets/bikes/yamaha/ybr125g-metallic-black.png"),
};

export const bikeImagePathMap = Object.fromEntries(Object.keys(bikeImageMap).map((key) => [key, `/assets/bikes/${key}.png`])) as Record<string, string>;

export function getBikeImage(company?: BikeCompany, model?: string, color?: BikeColor) {
  return bikeImageMap[getBikeImageKey(company, model, color)] || fallbackBikeImage;
}

export function hasBikeImage(company?: BikeCompany, model?: string, color?: BikeColor) {
  return getBikeImageKey(company, model, color) in bikeImageMap;
}

export function getAvailableBikeColors(company: BikeCompany, model: string, colors: BikeColor[]) {
  return colors.filter((color) => hasBikeImage(company, model, color));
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
