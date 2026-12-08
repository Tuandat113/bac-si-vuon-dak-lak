import { describe, it, expect } from "vitest";
import { calculateDosage } from "@/lib/calculator/dosage";

describe("calculateDosage", () => {
  it("calculates water, 16L tanks, and chemical amount for coffee by tree count", () => {
    const res = calculateDosage({
      crop: "coffee",
      amount: 100,
      areaUnit: "trees",
      dosagePer16L: 20,
      dosageUnit: "ml",
      tankSizeLiters: 16,
    });
    expect(res.estimatedTrees).toBe(100);
    expect(res.totalWaterLiters).toBe(120);
    expect(res.tankCount).toBe(8);
    expect(res.totalChemicalAmount).toBe(150);
  });

  it("converts sao (1,000 m2) to estimated trees for durian", () => {
    const res = calculateDosage({
      crop: "durian",
      amount: 1,
      areaUnit: "sao",
      dosagePer16L: 32,
      dosageUnit: "g",
      tankSizeLiters: 16,
    });
    expect(res.estimatedTrees).toBe(15);
    expect(res.totalWaterLiters).toBe(60);
    expect(res.tankCount).toBe(4);
    expect(res.totalChemicalAmount).toBe(120);
  });

  it("handles zero or negative amounts safely", () => {
    const res = calculateDosage({
      crop: "pepper",
      amount: -5,
      areaUnit: "trees",
      dosagePer16L: 25,
      dosageUnit: "ml",
      tankSizeLiters: 200,
    });
    expect(res.totalWaterLiters).toBe(0);
    expect(res.tankCount).toBe(0);
    expect(res.totalChemicalAmount).toBe(0);
  });
});
