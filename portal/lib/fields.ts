import type { HouseFeatures } from "./types";

export const featureFields: Array<{
  name: keyof HouseFeatures;
  label: string;
  min: number;
  max?: number;
  step: number;
}> = [
  { name: "square_footage", label: "Square footage", min: 1, step: 10 },
  { name: "bedrooms", label: "Bedrooms", min: 0, step: 1 },
  { name: "bathrooms", label: "Bathrooms", min: 0.5, step: 0.5 },
  { name: "year_built", label: "Year built", min: 1800, step: 1 },
  { name: "lot_size", label: "Lot size", min: 1, step: 100 },
  { name: "distance_to_city_center", label: "Distance to city center", min: 0, step: 0.1 },
  { name: "school_rating", label: "School rating", min: 0, max: 10, step: 0.1 }
];

export const defaultFeatures: HouseFeatures = {
  square_footage: 1800,
  bedrooms: 3,
  bathrooms: 2,
  year_built: 2005,
  lot_size: 7500,
  distance_to_city_center: 5,
  school_rating: 8
};
