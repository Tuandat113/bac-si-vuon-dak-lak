import { describe, it, expect } from "vitest";
import { buildDiagnosisPrompt, normalizeDiagnosisResponse } from "@/lib/ai/diagnose-service";

describe("diagnose-service", () => {
  it("injects only the selected crop diseases and weather context into the RAG prompt", () => {
    const prompt = buildDiagnosisPrompt({
      crop: "coffee",
      userSymptoms: "Lá có đốm vàng cam mặt dưới",
      weatherSummary: "TP. Buôn Ma Thuột sắp mưa 75%",
    });
    expect(prompt).toContain("Bệnh rỉ sắt cà phê");
    expect(prompt).not.toContain("Xì mủ");
    expect(prompt).toContain("TP. Buôn Ma Thuột sắp mưa 75%");
    expect(prompt).toContain("Lá có đốm vàng cam mặt dưới");
  });

  it("flags lowConfidenceWarning when confidence < 60", () => {
    const normalized = normalizeDiagnosisResponse({
      isValidImage: true,
      invalidReason: "",
      matchedDiseaseId: "coffee-leaf-rust",
      diseaseName: "Bệnh rỉ sắt cà phê",
      confidence: 52,
      severity: "medium",
      observedSymptoms: ["Đốm vàng mờ"],
      alternativeDiagnosis: "Đốm mắt cua",
      organicPlan: ["Tỉa cành"],
      chemicalPlan: ["Hexaconazole"],
      dosagePer16L: 20,
      dosageUnit: "ml",
      preHarvestIntervalDays: 14,
      weatherAdvice: "Chờ trời ráo",
      spokenSummary: "Có khả năng bị rỉ sắt.",
    });
    expect(normalized.lowConfidenceWarning).toBe(true);
    expect(normalized.confidence).toBe(52);
  });

  it("preserves invalid image rejection cleanly", () => {
    const normalized = normalizeDiagnosisResponse({
      isValidImage: false,
      invalidReason: "Ảnh bị mờ và không rõ lá cây.",
    });
    expect(normalized.isValidImage).toBe(false);
    expect(normalized.invalidReason).toContain("mờ");
  });
});
