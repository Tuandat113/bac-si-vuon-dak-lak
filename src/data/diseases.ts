import diseasesData from "./diseases.json";
import type { CropType, DiseaseRecord } from "@/types/agri";

export const ALL_DISEASES: DiseaseRecord[] = diseasesData as DiseaseRecord[];

export function getDiseasesByCrop(crop: CropType): DiseaseRecord[] {
  return ALL_DISEASES.filter((d) => d.crop === crop);
}

export function getDiseaseById(id: string): DiseaseRecord | undefined {
  return ALL_DISEASES.find((d) => d.id === id);
}
