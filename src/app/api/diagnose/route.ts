import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildDiagnosisPrompt,
  DIAGNOSIS_RESPONSE_SCHEMA,
  normalizeDiagnosisResponse,
} from "@/lib/ai/diagnose-service";
import type { CropType } from "@/types/agri";

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình GEMINI_API_KEY trong file .env.local. Bạn có thể dùng nút 'Chế độ Demo' để xem thử kết quả ngay hoặc thêm API key miễn phí từ Google AI Studio.",
      },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const crop: CropType = body.crop === "durian" || body.crop === "pepper" ? body.crop : "coffee";
    const imageBase64: string = body.imageBase64 || "";
    const mimeType: string = body.mimeType || "image/jpeg";
    const userSymptoms: string = body.userSymptoms || "";
    const weatherSummary: string = body.weatherSummary || "";

    if (!imageBase64) {
      return NextResponse.json({ error: "Vui lòng chọn hoặc chụp ảnh cây trồng." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = buildDiagnosisPrompt({ crop, userSymptoms, weatherSummary });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            { text: prompt },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: DIAGNOSIS_RESPONSE_SCHEMA,
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    const result = normalizeDiagnosisResponse(parsed);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi phân tích ảnh bằng AI. Vui lòng thử lại sau giây lát.", detail: String(error) },
      { status: 502 }
    );
  }
}
