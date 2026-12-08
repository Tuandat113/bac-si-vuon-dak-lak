export type CropType = "coffee" | "durian" | "pepper";

export type SeverityLevel = "low" | "medium" | "high";

export interface District {
  id: string;
  name: string;
  lat: number;
  lon: number;
  keyCrops: CropType[];
}

export interface ChemicalTreatment {
  activeIngredients: string[];
  dosagePer16L: number;
  unit: "ml" | "g";
  preHarvestIntervalDays: number;
}

export interface DiseaseRecord {
  id: string;
  crop: CropType;
  name: string;
  scientificName: string;
  keySymptoms: string[];
  favorableWeather: string;
  organicTreatment: string[];
  chemicalTreatment: ChemicalTreatment;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  precipSumMm: number;
  precipProbMax: number;
  humidityMean: number;
}

export interface WeatherRiskReport {
  districtId: string;
  districtName: string;
  currentTemp: number;
  currentHumidity: number;
  next12hRainProb: number;
  next12hRainMm: number;
  canSprayNow: boolean;
  sprayAdvice: string;
  fungalRisk: SeverityLevel;
  fungalWarning: string;
  daily: DailyForecast[];
}

export interface DiagnosisResult {
  isValidImage: boolean;
  invalidReason: string;
  matchedDiseaseId: string;
  diseaseName: string;
  confidence: number;
  lowConfidenceWarning: boolean;
  severity: SeverityLevel;
  observedSymptoms: string[];
  alternativeDiagnosis: string;
  organicPlan: string[];
  chemicalPlan: string[];
  dosagePer16L: number;
  dosageUnit: "ml" | "g";
  preHarvestIntervalDays: number;
  weatherAdvice: string;
  spokenSummary: string;
}

export type AreaUnit = "trees" | "sao" | "ha";

export interface DosageInput {
  crop: CropType;
  amount: number;
  areaUnit: AreaUnit;
  dosagePer16L: number;
  dosageUnit: "ml" | "g";
  tankSizeLiters: 16 | 200;
}

export interface DosageCalculation {
  totalWaterLiters: number;
  tankCount: number;
  totalChemicalAmount: number;
  dosageUnit: "ml" | "g";
  estimatedTrees: number;
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  crop: CropType;
  districtName: string;
  thumbnailDataUrl: string;
  diseaseName: string;
  severity: SeverityLevel;
  confidence: number;
  notes: string;
}
