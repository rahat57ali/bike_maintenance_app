import { ImageSourcePropType } from "react-native";

import { BikeColor, BikeCompany } from "@/constants/bikeCatalog";

type CompanySlug = "honda" | "suzuki" | "yamaha";
type BikeImageSourceMap = Partial<Record<CompanySlug, Record<string, Partial<Record<string, ImageSourcePropType>>>>>;
type BikeImagePathMap = Partial<Record<CompanySlug, Record<string, Partial<Record<string, string>>>>>;

export const fallbackBikeImage = require("../assets/bikes/placeholder.png");

export const bikeImageSourceMap: BikeImageSourceMap = {
  honda: {
    cb125f: {
      blue: require("../assets/bikes/honda/cb125f-blue.png"),
      red: require("../assets/bikes/honda/cb125f-red.png"),
    },
    cb150f: {
      black: require("../assets/bikes/honda/cb150f-black.png"),
      blue: require("../assets/bikes/honda/cb150f-blue.png"),
      red: require("../assets/bikes/honda/cb150f-red.png"),
      silver: require("../assets/bikes/honda/cb150f-silver.png"),
    },
    "cd70-dream": {
      black: require("../assets/bikes/honda/cd70-dream-black.png"),
      red: require("../assets/bikes/honda/cd70-dream-red.png"),
      silver: require("../assets/bikes/honda/cd70-dream-silver.png"),
    },
    cg125: {
      black: require("../assets/bikes/honda/cg125-black.png"),
      blue: require("../assets/bikes/honda/cg125-blue.png"),
      red: require("../assets/bikes/honda/cg125-red.png"),
    },
    cg125s: {
      black: require("../assets/bikes/honda/cg125s-black.png"),
      red: require("../assets/bikes/honda/cg125s-red.png"),
    },
    pridor: {
      black: require("../assets/bikes/honda/pridor-black.png"),
      blue: require("../assets/bikes/honda/pridor-blue.png"),
      red: require("../assets/bikes/honda/pridor-red.png"),
    },
  },
  suzuki: {
    gd110s: {
      black: require("../assets/bikes/suzuki/gd110s-black.png"),
      blue: require("../assets/bikes/suzuki/gd110s-blue.png"),
      red: require("../assets/bikes/suzuki/gd110s-red.png"),
    },
    gr150: {
      black: require("../assets/bikes/suzuki/gr150-black.png"),
      red: require("../assets/bikes/suzuki/gr150-red.png"),
    },
    gs150: {
      black: require("../assets/bikes/suzuki/gs150-black.png"),
    },
    gsx125: {
      black: require("../assets/bikes/suzuki/gsx125-black.png"),
      blue: require("../assets/bikes/suzuki/gsx125-blue.png"),
      red: require("../assets/bikes/suzuki/gsx125-red.png"),
    },
  },
  yamaha: {
    yb125z: {
      black: require("../assets/bikes/yamaha/yb125z-black.png"),
      red: require("../assets/bikes/yamaha/yb125z-red.png"),
    },
    "yb125z-dx": {
      black: require("../assets/bikes/yamaha/yb125z-dx-black.png"),
      red: require("../assets/bikes/yamaha/yb125z-dx-red.png"),
    },
    ybr125: {
      black: require("../assets/bikes/yamaha/ybr125-black.png"),
    },
    ybr125g: {
      "matt-dark-gray": require("../assets/bikes/yamaha/ybr125g-matt-dark-gray.png"),
      "matt-orange": require("../assets/bikes/yamaha/ybr125g-matt-orange.png"),
      "metallic-black": require("../assets/bikes/yamaha/ybr125g-metallic-black.png"),
    },
  },
};

export const bikeImagePathMap: BikeImagePathMap = {
  honda: {
    cb125f: {
      blue: "/assets/bikes/honda/cb125f-blue.png",
      red: "/assets/bikes/honda/cb125f-red.png",
    },
    cb150f: {
      black: "/assets/bikes/honda/cb150f-black.png",
      blue: "/assets/bikes/honda/cb150f-blue.png",
      red: "/assets/bikes/honda/cb150f-red.png",
      silver: "/assets/bikes/honda/cb150f-silver.png",
    },
    "cd70-dream": {
      black: "/assets/bikes/honda/cd70-dream-black.png",
      red: "/assets/bikes/honda/cd70-dream-red.png",
      silver: "/assets/bikes/honda/cd70-dream-silver.png",
    },
    cg125: {
      black: "/assets/bikes/honda/cg125-black.png",
      blue: "/assets/bikes/honda/cg125-blue.png",
      red: "/assets/bikes/honda/cg125-red.png",
    },
    cg125s: {
      black: "/assets/bikes/honda/cg125s-black.png",
      red: "/assets/bikes/honda/cg125s-red.png",
    },
    pridor: {
      black: "/assets/bikes/honda/pridor-black.png",
      blue: "/assets/bikes/honda/pridor-blue.png",
      red: "/assets/bikes/honda/pridor-red.png",
    },
  },
  suzuki: {
    gd110s: {
      black: "/assets/bikes/suzuki/gd110s-black.png",
      blue: "/assets/bikes/suzuki/gd110s-blue.png",
      red: "/assets/bikes/suzuki/gd110s-red.png",
    },
    gr150: {
      black: "/assets/bikes/suzuki/gr150-black.png",
      red: "/assets/bikes/suzuki/gr150-red.png",
    },
    gs150: {
      black: "/assets/bikes/suzuki/gs150-black.png",
    },
    gsx125: {
      black: "/assets/bikes/suzuki/gsx125-black.png",
      blue: "/assets/bikes/suzuki/gsx125-blue.png",
      red: "/assets/bikes/suzuki/gsx125-red.png",
    },
  },
  yamaha: {
    yb125z: {
      black: "/assets/bikes/yamaha/yb125z-black.png",
      red: "/assets/bikes/yamaha/yb125z-red.png",
    },
    "yb125z-dx": {
      black: "/assets/bikes/yamaha/yb125z-dx-black.png",
      red: "/assets/bikes/yamaha/yb125z-dx-red.png",
    },
    ybr125: {
      black: "/assets/bikes/yamaha/ybr125-black.png",
    },
    ybr125g: {
      "matt-dark-gray": "/assets/bikes/yamaha/ybr125g-matt-dark-gray.png",
      "matt-orange": "/assets/bikes/yamaha/ybr125g-matt-orange.png",
      "metallic-black": "/assets/bikes/yamaha/ybr125g-metallic-black.png",
    },
  },
};

export const fallbackBikeImagePath = "/assets/bikes/placeholder.png";

export function getBikeImage(company?: BikeCompany, model?: string, color?: BikeColor) {
  const companyKey = companySlug(company);
  const modelKey = modelSlug(model);
  const colorKey = slug(color);
  return bikeImageSourceMap[companyKey]?.[modelKey]?.[colorKey] || fallbackBikeImage;
}

export function hasBikeImage(company?: BikeCompany, model?: string, color?: BikeColor) {
  const companyKey = companySlug(company);
  const modelKey = modelSlug(model);
  const colorKey = slug(color);
  return Boolean(bikeImageSourceMap[companyKey]?.[modelKey]?.[colorKey]);
}

export function getAvailableBikeColors(company: BikeCompany, model: string, colors: BikeColor[]) {
  return colors.filter((color) => hasBikeImage(company, model, color));
}

export function getBikeImageKey(company?: BikeCompany, model?: string, color?: BikeColor) {
  return `${companySlug(company)}/${modelSlug(model)}-${slug(color)}`;
}

function companySlug(company?: BikeCompany): CompanySlug {
  if (company === "Suzuki Pakistan") return "suzuki";
  if (company === "Yamaha Pakistan") return "yamaha";
  return "honda";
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
