import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildDiagnosisPrompt,
  DIAGNOSIS_RESPONSE_SCHEMA,
  normalizeDiagnosisResponse,
} from "@/lib/ai/diagnose-service";
import type { CropType } from "@/types/agri";

const GROQ_JSON_INSTRUCTION = `
QUAN TRỌNG: Chỉ trả về DUY NHẤT một đối tượng JSON hợp lệ (không thêm markdown, không giải thích ngoài JSON), viết ngắn gọn súc tích (mỗi mảng 2-3 ý ngắn) với đúng các trường sau:
{
  "isValidImage": boolean,
  "invalidReason": string,
  "matchedDiseaseId": string,
  "diseaseName": string,
  "confidence": number (0-100),
  "severity": "low" | "medium" | "high",
  "observedSymptoms": string[],
  "alternativeDiagnosis": string,
  "organicPlan": string[],
  "chemicalPlan": string[],
  "dosagePer16L": number,
  "dosageUnit": "ml" | "g",
  "preHarvestIntervalDays": number,
  "weatherAdvice": string,
  "spokenSummary": string
}`;

async function diagnoseWithGroq(
  groqKey: string,
  prompt: string,
  imageBase64: string,
  mimeType: string
) {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${groqKey}`,
    },
    body: JSON.stringify({
      model: "qwen/qwen3.8-27b",
      temperature: 0.2,
      max_tokens: 950,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: `${prompt}\n${GROQ_JSON_INSTRUCTION}` },
            {
              type: "image_url",
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
          ],
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq HTTP ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const content: string = data.choices?.[0]?.message?.content || "{}";
  return JSON.parse(content);
}

async function diagnoseWithGemini(
  geminiKey: string,
  prompt: string,
  imageBase64: string,
  mimeType: string
) {
  const ai = new GoogleGenAI({ apiKey: geminiKey });
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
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
  return JSON.parse(response.text || "{}");
}

export async function POST(request: Request) {
  const rawGemini = process.env.GEMINI_API_KEY?.trim() || "";
  const groqKey =
    process.env.GROQ_API_KEY?.trim() || (rawGemini.startsWith("gsk_") ? rawGemini : "");
  const geminiKey = rawGemini && !rawGemini.startsWith("gsk_") ? rawGemini : "";

  if (!groqKey && !geminiKey) {
    return NextResponse.json(
      {
        error:
          "Chưa cấu hình GROQ_API_KEY hoặc GEMINI_API_KEY trong file .env.local. Bạn có thể dùng nút 'Thử mẫu Demo' để xem thử ngay.",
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

    const prompt = buildDiagnosisPrompt({ crop, userSymptoms, weatherSummary });
    const parsed = groqKey
      ? await diagnoseWithGroq(groqKey, prompt, imageBase64, mimeType)
      : await diagnoseWithGemini(geminiKey, prompt, imageBase64, mimeType);

    const result = normalizeDiagnosisResponse(parsed);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: "Lỗi khi phân tích ảnh bằng AI. Vui lòng thử lại sau giây lát.", detail: String(error) },
      { status: 502 }
    );
  }
}
