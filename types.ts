export interface AnalysisCriterion {
  isBullish: boolean;
  reason: string;
}

export interface HistoricalDataPoint {
  date: string; // "YYYY-MM-DD"
  price: number;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface Analysis {
  symbol: string;
  marketCap: string; // "Large-Cap", "Mid-Cap", "Small-Cap"
  demandSupplyZone: AnalysisCriterion;
  supportZone: AnalysisCriterion;
  breakoutPotential: AnalysisCriterion;
  summary: string;
  bullishRating: number;
  historicalData: HistoricalDataPoint[];
  sources?: GroundingSource[];
}

export interface BullishSignal {
  symbol: string;
  reason:string;
  marketCap: string; // "Large-Cap", "Mid-Cap", "Small-Cap"
  bullishRating: number;
}