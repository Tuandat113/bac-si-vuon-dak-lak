import { describe, it, expect } from "vitest";
import { DAKLAK_DISTRICTS, getDistrictById } from "@/data/daklak-locations";
import { ALL_DISEASES, getDiseasesByCrop, getDiseaseById } from "@/data/diseases";

describe("Đắk Lắk Knowledge Base", () => {
  it("contains 8 key Đắk Lắk districts with valid coordinates", () => {
    expect(DAKLAK_DISTRICTS).toHaveLength(8);
    for (const d of DAKLAK_DISTRICTS) {
      expect(d.lat).toBeGreaterThan(12);
      expect(d.lat).toBeLessThan(14);
      expect(d.lon).toBeGreaterThan(107);
      expect(d.lon).toBeLessThan(109);
    }
    expect(getDistrictById("bmt")?.name).toContain("Buôn Ma Thuột");
  });

  it("contains exactly 18 curated diseases (6 per crop)", () => {
    expect(ALL_DISEASES).toHaveLength(18);
    expect(getDiseasesByCrop("coffee")).toHaveLength(6);
    expect(getDiseasesByCrop("durian")).toHaveLength(6);
    expect(getDiseasesByCrop("pepper")).toHaveLength(6);
  });

  it("ensures every disease has positive dosage and organic plan", () => {
    for (const item of ALL_DISEASES) {
      expect(item.keySymptoms.length).toBeGreaterThan(0);
      expect(item.organicTreatment.length).toBeGreaterThan(0);
      expect(item.chemicalTreatment.dosagePer16L).toBeGreaterThan(0);
      expect(item.chemicalTreatment.preHarvestIntervalDays).toBeGreaterThanOrEqual(7);
    }
    expect(getDiseaseById("coffee-leaf-rust")?.crop).toBe("coffee");
  });
});
