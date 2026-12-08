import type { CropType, DosageCalculation, DosageInput } from "@/types/agri";

const TREES_PER_SAO: Record<CropType, number> = {
  coffee: 110,  // ~1.100 cây/ha
  durian: 15,   // ~150 cây/ha
  pepper: 160,  // ~1.600 trụ/ha
};

const LITERS_PER_TREE: Record<CropType, number> = {
  coffee: 1.2,
  durian: 4.0,
  pepper: 1.0,
};

export function calculateDosage(input: DosageInput): DosageCalculation {
  const safeAmount = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
  const safeDosage = Math.max(0, Number.isFinite(input.dosagePer16L) ? input.dosagePer16L : 0);

  if (safeAmount === 0) {
    return {
      totalWaterLiters: 0,
      tankCount: 0,
      totalChemicalAmount: 0,
      dosageUnit: input.dosageUnit,
      estimatedTrees: 0,
    };
  }

  let estimatedTrees = safeAmount;
  if (input.areaUnit === "sao") {
    estimatedTrees = Math.round(safeAmount * TREES_PER_SAO[input.crop]);
  } else if (input.areaUnit === "ha") {
    estimatedTrees = Math.round(safeAmount * TREES_PER_SAO[input.crop] * 10);
  }

  const totalWaterLiters = Math.round(estimatedTrees * LITERS_PER_TREE[input.crop]);
  const tankCount = Math.ceil(totalWaterLiters / input.tankSizeLiters);
  const totalChemicalAmount = Math.round((totalWaterLiters / 16) * safeDosage);

  return {
    totalWaterLiters,
    tankCount,
    totalChemicalAmount,
    dosageUnit: input.dosageUnit,
    estimatedTrees,
  };
}
