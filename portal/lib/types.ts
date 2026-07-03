export type HouseFeatures = {
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  distance_to_city_center: number;
  school_rating: number;
};

export type PredictionResponse = {
  predicted_price: number;
};

export type EstimateHistoryItem = {
  input: HouseFeatures;
  prediction: PredictionResponse;
};

export type MarketSummary = {
  averagePrice: number;
  averageArea: number;
  minimumPrice: number;
  maximumPrice: number;
  totalProperties: number;
};

export type HouseRecord = {
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
  price: number;
};

export type MarketSegments = {
  averagePriceByBedrooms: Record<string, number>;
  propertyCountByPriceBand: Record<string, number>;
};
