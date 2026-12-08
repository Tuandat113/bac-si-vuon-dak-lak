import { Type } from "@google/genai";
import { getDiseasesByCrop } from "@/data/diseases";
import type { CropType, DiagnosisResult, SeverityLevel } from "@/types/agri";

const CROP_LABELS: Record<CropType, string> = {
  coffee: "Cà phê",
  durian: "Sầu riêng",
  pepper: "Hồ tiêu",
};

export interface PromptContext {
  crop: CropType;
  userSymptoms?: string;
  weatherSummary?: string;
}

export function buildDiagnosisPrompt(ctx: PromptContext): string {
  const diseases = getDiseasesByCrop(ctx.crop);
  const knowledgeBlock = diseases
    .map(
      (d) =>
        `- ID: ${d.id} | Tên: ${d.name} (${d.scientificName}) | Triệu chứng: ${d.keySymptoms.join("; ")} | Hữu cơ: ${d.organicTreatment.join("; ")} | Hóa học: ${d.chemicalTreatment.activeIngredients.join(", ")} (${d.chemicalTreatment.dosagePer16L}${d.chemicalTreatment.unit}/bình 16L, cách ly ${d.chemicalTreatment.preHarvestIntervalDays} ngày)`
    )
    .join("\n");

  return [
    `Bạn là Kỹ sư Khuyến nông chuyên sâu về cây ${CROP_LABELS[ctx.crop]} tại tỉnh Đắk Lắk (Tây Nguyên).`,
    `Hãy phân tích ảnh người nông dân gửi kèm và đối chiếu với KHO TRI THỨC BỆNH CÂY ĐẮK LẮK bên dưới:`,
    knowledgeBlock,
    ``,
    `Mô tả thêm của nông dân: "${ctx.userSymptoms?.trim() || "Không có mô tả thêm"}".`,
    `Ngữ cảnh thời tiết hiện tại: "${ctx.weatherSummary?.trim() || "Chưa có dữ liệu thời tiết"}".`,
    ``,
    `YÊU CẦU BẮT BUỘC:`,
    `1. Nếu ảnh KHÔNG phải cây trồng/lá/thân/quả hoặc quá mờ không thể quan sát: đặt isValidImage = false và giải thích ngắn gọn trong invalidReason cách chụp lại.`,
    `2. Nếu ảnh hợp lệ: đặt isValidImage = true, ưu tiên khớp với danh sách bệnh trong kho tri thức ở trên (điền matchedDiseaseId), hoặc ghi rõ bệnh thực tế nếu ngoài danh sách.`,
    `3. Luôn ưu tiên phác đồ hữu cơ/sinh học trước, chỉ dùng hoạt chất hóa học khi bệnh trung bình/nặng, kèm liều chuẩn cho bình 16L và số ngày cách ly.`,
    `4. Viết spokenSummary (2-3 câu ngắn, thân thiện, xưng "bác", dễ nghe khi đọc bằng giọng nói tiếng Việt).`,
  ].join("\n");
}

export const DIAGNOSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isValidImage: { type: Type.BOOLEAN },
    invalidReason: { type: Type.STRING },
    matchedDiseaseId: { type: Type.STRING },
    diseaseName: { type: Type.STRING },
    confidence: { type: Type.NUMBER },
    severity: { type: Type.STRING },
    observedSymptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    alternativeDiagnosis: { type: Type.STRING },
    organicPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
    chemicalPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
    dosagePer16L: { type: Type.NUMBER },
    dosageUnit: { type: Type.STRING },
    preHarvestIntervalDays: { type: Type.NUMBER },
    weatherAdvice: { type: Type.STRING },
    spokenSummary: { type: Type.STRING },
  },
  required: ["isValidImage", "invalidReason", "diseaseName", "confidence", "severity", "spokenSummary"],
};

export function normalizeDiagnosisResponse(raw: Partial<DiagnosisResult>): DiagnosisResult {
  const confidence = Math.max(0, Math.min(100, Math.round(Number(raw.confidence ?? 0))));
  const severity: SeverityLevel =
    raw.severity === "low" || raw.severity === "medium" || raw.severity === "high"
      ? raw.severity
      : "medium";
  const dosageUnit = raw.dosageUnit === "g" ? "g" : "ml";

  return {
    isValidImage: Boolean(raw.isValidImage),
    invalidReason: raw.invalidReason || "",
    matchedDiseaseId: raw.matchedDiseaseId || "",
    diseaseName: raw.diseaseName || "Chưa xác định rõ bệnh",
    confidence,
    lowConfidenceWarning: Boolean(raw.isValidImage) && confidence < 60,
    severity,
    observedSymptoms: Array.isArray(raw.observedSymptoms) ? raw.observedSymptoms : [],
    alternativeDiagnosis: raw.alternativeDiagnosis || "",
    organicPlan: Array.isArray(raw.organicPlan) ? raw.organicPlan : [],
    chemicalPlan: Array.isArray(raw.chemicalPlan) ? raw.chemicalPlan : [],
    dosagePer16L: Number(raw.dosagePer16L) > 0 ? Number(raw.dosagePer16L) : 20,
    dosageUnit,
    preHarvestIntervalDays: Number(raw.preHarvestIntervalDays) >= 0 ? Number(raw.preHarvestIntervalDays) : 14,
    weatherAdvice: raw.weatherAdvice || "",
    spokenSummary:
      raw.spokenSummary ||
      "Mình đã phân tích xong ảnh cây trồng của bác. Bác xem chi tiết phác đồ chăm sóc bên dưới nhé.",
  };
}
