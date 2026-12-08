# Bác Sĩ Vườn Đắk Lắk (Tây Nguyên AgriCare AI) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first Next.js Web App (PWA) that diagnoses diseases on Coffee, Durian, and Black Pepper in Đắk Lắk via photo + Vietnamese voice, integrates real-time Open-Meteo weather risk alerts, calculates spray dosages, stores a local garden journal, and produces the Round 1 competition proposal (≤ 5 pages).

**Architecture:** Next.js App Router serves both the mobile-first UI and two server-side API routes (`/api/diagnose` and `/api/weather`). `/api/diagnose` performs Lightweight RAG by injecting a curated 18-disease Đắk Lắk knowledge base (filtered by selected crop) plus current district weather into Gemini 2.5 Flash with a strict JSON response schema. Pure domain logic (`dosage.ts`, `risk-engine.ts`, `diagnose-service.ts`, `journal.ts`) is isolated under `src/lib/` and tested with Vitest.

**Tech Stack:** Next.js 15 (App Router, TypeScript), Tailwind CSS, `@google/genai`, Open-Meteo API, Web Speech API (`vi-VN`), `lucide-react`, Vitest (`jsdom`).

---

## File Structure Map

```text
docs/
├── superpowers/specs/2026-12-08-daklak-agri-ai-design.md   (existing)
├── superpowers/plans/2026-12-08-daklak-agri-ai.md          (this plan)
└── vong-1-thuyet-minh-y-tuong.md                           (Round 1 ≤ 5-page proposal)
public/
└── manifest.json                                           (PWA manifest)
src/
├── types/
│   └── agri.ts                                             (Shared domain types)
├── data/
│   ├── daklak-locations.ts                                 (8 Đắk Lắk districts + GPS)
│   ├── diseases.json                                       (18 curated diseases: 6/crop)
│   ├── diseases.ts                                         (Typed loaders & filters)
│   └── demo-samples.ts                                     (3 stage-safe Demo Mode samples)
├── lib/
│   ├── calculator/dosage.ts                                (Pure spray dosage calculator)
│   ├── weather/risk-engine.ts                              (Pure rain/fungal risk engine)
│   ├── ai/diagnose-service.ts                              (Prompt/RAG builder + schema + normalizer)
│   ├── image/compress.ts                                   (Client canvas image compressor)
│   ├── storage/journal.ts                                  (LocalStorage garden journal CRUD)
│   └── voice/useSpeech.ts                                  (vi-VN STT & TTS hooks)
├── components/
│   ├── BottomNav.tsx                                       (4-tab mobile navigation bar)
│   ├── DiagnosisCard.tsx                                   (Structured diagnosis result + TTS + dosage)
│   └── CropSelector.tsx                                    (Large-button Coffee/Durian/Pepper selector)
└── app/
    ├── layout.tsx                                          (Root mobile-first layout + metadata)
    ├── globals.css                                         (Tailwind + high-contrast tokens)
    ├── page.tsx                                            (Tab 1: Khám cây Ảnh + Giọng nói)
    ├── weather/page.tsx                                    (Tab 2: Thời tiết & Cảnh báo 8 huyện)
    ├── calculator/page.tsx                                 (Tab 3: Tính liều lượng pha thuốc)
    ├── journal/page.tsx                                    (Tab 4: Nhật ký vườn & Cẩm nang 18 bệnh)
    └── api/
        ├── weather/route.ts                                (Open-Meteo proxy + risk-engine)
        └── diagnose/route.ts                               (Gemini 2.5 Flash structured vision endpoint)
tests/
├── diseases.test.ts
├── dosage.test.ts
├── risk-engine.test.ts
├── diagnose-service.test.ts
└── journal.test.ts
```

---

### Task 1: Project Scaffold, Git Init, Vitest & Shared Types

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts`, `.env.example`, `.gitignore`
- Create: `src/types/agri.ts`

- [ ] **Step 1: Initialize Git repository and Next.js project**

Run:
```powershell
git init
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
```
Expected: Next.js app scaffolded in workspace root without errors (note: if `create-next-app` warns about existing `docs/` folder, create in a temp subfolder or move `package.json` cleanly, or initialize `package.json` directly).

- [ ] **Step 2: Install runtime and test dependencies**

Run:
```powershell
npm install @google/genai lucide-react
npm install -D vitest @vitejs/plugin-react jsdom
```
Expected: Packages installed and listed in `package.json`.

- [ ] **Step 3: Create `vitest.config.ts` and `.env.example`**

Write `vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
```

Write `.env.example`:
```env
# Lấy miễn phí tại https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here
```

- [ ] **Step 4: Create shared domain types in `src/types/agri.ts`**

```ts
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
```

- [ ] **Step 5: Verify TypeScript compiles and commit**

Run: `npx tsc --noEmit`
Expected: Exit code 0 with no type errors.

```powershell
git add .
git commit -m "chore: scaffold Next.js app, Vitest config, and shared agriculture types"
```

---

### Task 2: Đắk Lắk Locations & 18-Disease Curated Knowledge Base

**Files:**
- Create: `src/data/daklak-locations.ts`
- Create: `src/data/diseases.json`
- Create: `src/data/diseases.ts`
- Test: `tests/diseases.test.ts`

- [ ] **Step 1: Write the failing test in `tests/diseases.test.ts`**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/diseases.test.ts`
Expected: FAIL because `@/data/daklak-locations` and `@/data/diseases` do not exist yet.

- [ ] **Step 3: Create `src/data/daklak-locations.ts`**

```ts
import type { District } from "@/types/agri";

export const DAKLAK_DISTRICTS: District[] = [
  { id: "bmt", name: "TP. Buôn Ma Thuột", lat: 12.6667, lon: 108.0378, keyCrops: ["coffee", "durian", "pepper"] },
  { id: "krong-pak", name: "H. Krông Pắk", lat: 12.6833, lon: 108.3167, keyCrops: ["durian", "coffee"] },
  { id: "cu-mgar", name: "H. Cư M'gar", lat: 12.8256, lon: 108.0789, keyCrops: ["coffee", "pepper", "durian"] },
  { id: "ea-hleo", name: "H. Ea H'leo", lat: 13.1967, lon: 108.2106, keyCrops: ["pepper", "coffee", "durian"] },
  { id: "buon-ho", name: "TX. Buôn Hồ", lat: 12.9175, lon: 108.2644, keyCrops: ["coffee", "pepper"] },
  { id: "krong-nang", name: "H. Krông Năng", lat: 12.9500, lon: 108.3500, keyCrops: ["coffee", "pepper", "durian"] },
  { id: "cu-kuin", name: "H. Cư Kuin", lat: 12.5667, lon: 108.1667, keyCrops: ["coffee", "pepper"] },
  { id: "krong-ana", name: "H. Krông Ana", lat: 12.4833, lon: 108.0333, keyCrops: ["coffee", "durian"] },
];

export function getDistrictById(id: string): District | undefined {
  return DAKLAK_DISTRICTS.find((d) => d.id === id);
}
```

- [ ] **Step 4: Create `src/data/diseases.json` (18 Đắk Lắk diseases) and `src/data/diseases.ts`**

Create `src/data/diseases.json` with all 18 structured disease records:
- Coffee (6): `coffee-leaf-rust` (Rỉ sắt), `coffee-pink-disease` (Nấm hồng), `coffee-cercospora` (Đốm mắt cua), `coffee-anthracnose` (Thán thư khô cành khô quả), `coffee-mealybug` (Rệp sáp), `coffee-twig-borer` (Mọt đục cành).
- Durian (6): `durian-phytophthora` (Xì mủ thối thân/trái), `durian-leaf-blight` (Cháy lá chết ngọn), `durian-algal-spot` (Đốm rong), `durian-anthracnose` (Thán thư lá/trái), `durian-psyllid` (Rầy xanh/Rầy phấn), `durian-red-mite` (Nhện đỏ).
- Pepper (6): `pepper-quick-wilt` (Chết nhanh), `pepper-slow-wilt` (Chết chậm), `pepper-anthracnose` (Thán thư tiêu), `pepper-algal-spot` (Đốm tảo), `pepper-mealybug` (Rệp sáp gốc), `pepper-lace-bug` (Bọ xít lưới).

Write `src/data/diseases.ts`:
```ts
import diseasesData from "./diseases.json";
import type { CropType, DiseaseRecord } from "@/types/agri";

export const ALL_DISEASES: DiseaseRecord[] = diseasesData as DiseaseRecord[];

export function getDiseasesByCrop(crop: CropType): DiseaseRecord[] {
  return ALL_DISEASES.filter((d) => d.crop === crop);
}

export function getDiseaseById(id: string): DiseaseRecord | undefined {
  return ALL_DISEASES.find((d) => d.id === id);
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npx vitest run tests/diseases.test.ts`
Expected: PASS (3 tests passed).

```powershell
git add src/data/ tests/diseases.test.ts
git commit -m "feat: add 8 Dak Lak districts and 18 curated crop disease records"
```

---

### Task 3: Dosage Calculator Engine (`src/lib/calculator/dosage.ts`)

**Files:**
- Create: `src/lib/calculator/dosage.ts`
- Test: `tests/dosage.test.ts`

- [ ] **Step 1: Write the failing test in `tests/dosage.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { calculateDosage } from "@/lib/calculator/dosage";

describe("calculateDosage", () => {
  it("calculates water, 16L tanks, and chemical amount for coffee by tree count", () => {
    // Coffee: 1.2L water/tree -> 100 trees = 120L -> 8 tanks (16L) -> 150ml at 20ml/16L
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
    // Durian: ~15 trees/sao, 4L water/tree -> 15 * 4 = 60L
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/dosage.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/calculator/dosage.ts`**

```ts
import type { CropType, DosageCalculation, DosageInput } from "@/types/agri";

const TREES_PER_SAO: Record<CropType, number> = {
  coffee: 110,  // ~1,100 cây/ha
  durian: 15,   // ~150 cây/ha
  pepper: 160,  // ~1,600 trụ/ha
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
```

- [ ] **Step 4: Run test to verify it passes and commit**

Run: `npx vitest run tests/dosage.test.ts`
Expected: PASS (3 tests passed).

```powershell
git add src/lib/calculator/dosage.ts tests/dosage.test.ts
git commit -m "feat: add spray dosage calculator with unit tests"
```

---

### Task 4: Weather Risk Engine & `/api/weather` Route

**Files:**
- Create: `src/lib/weather/risk-engine.ts`
- Create: `src/app/api/weather/route.ts`
- Test: `tests/risk-engine.test.ts`

- [ ] **Step 1: Write the failing test in `tests/risk-engine.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import { evaluateWeatherRisk } from "@/lib/weather/risk-engine";
import { DAKLAK_DISTRICTS } from "@/data/daklak-locations";

describe("evaluateWeatherRisk", () => {
  const district = DAKLAK_DISTRICTS[0];

  it("blocks spraying and flags high fungal risk when rain prob >= 60% and humidity >= 80%", () => {
    const report = evaluateWeatherRisk(district, {
      currentTemp: 24,
      currentHumidity: 86,
      next12hRainProb: 75,
      next12hRainMm: 8.5,
      daily: [
        { date: "2026-12-08", tempMax: 27, tempMin: 19, precipSumMm: 12, precipProbMax: 80, humidityMean: 85 },
      ],
    });
    expect(report.canSprayNow).toBe(false);
    expect(report.fungalRisk).toBe("high");
    expect(report.sprayAdvice).toContain("không nên phun");
  });

  it("allows spraying and flags low fungal risk in dry weather", () => {
    const report = evaluateWeatherRisk(district, {
      currentTemp: 28,
      currentHumidity: 62,
      next12hRainProb: 15,
      next12hRainMm: 0,
      daily: [
        { date: "2026-12-08", tempMax: 30, tempMin: 20, precipSumMm: 0, precipProbMax: 15, humidityMean: 62 },
      ],
    });
    expect(report.canSprayNow).toBe(true);
    expect(report.fungalRisk).toBe("low");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/risk-engine.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/weather/risk-engine.ts`**

```ts
import type { DailyForecast, District, SeverityLevel, WeatherRiskReport } from "@/types/agri";

export interface RawWeatherMetrics {
  currentTemp: number;
  currentHumidity: number;
  next12hRainProb: number;
  next12hRainMm: number;
  daily: DailyForecast[];
}

export function evaluateWeatherRisk(
  district: District,
  metrics: RawWeatherMetrics
): WeatherRiskReport {
  const canSprayNow = metrics.next12hRainProb < 60 && metrics.next12hRainMm <= 2;

  const sprayAdvice = canSprayNow
    ? `Thời tiết tại ${district.name} 12 giờ tới khá ráo (xác suất mưa ${metrics.next12hRainProb}%), thuận lợi để phun thuốc vào sáng sớm hoặc chiều mát.`
    : `Cảnh báo: ${district.name} có khả năng mưa (${metrics.next12hRainProb}%, ~${metrics.next12hRainMm.toFixed(1)}mm) trong 12 giờ tới, bác không nên phun thuốc lúc này để tránh rửa trôi.`;

  let fungalRisk: SeverityLevel = "low";
  let fungalWarning = "Độ ẩm ổn định, nguy cơ bùng phát nấm bệnh thấp. Duy trì thăm vườn định kỳ.";

  if (metrics.currentHumidity >= 80 && (metrics.next12hRainMm > 2 || metrics.next12hRainProb >= 60)) {
    fungalRisk = "high";
    fungalWarning =
      "Độ ẩm cao kèm mưa tạo điều kiện mạnh cho nấm rỉ sắt (cà phê), Phytophthora xì mủ (sầu riêng) và chết nhanh (hồ tiêu). Cần kiểm tra thoát nước gốc ngay.";
  } else if (metrics.currentHumidity >= 75 || metrics.next12hRainProb >= 40) {
    fungalRisk = "medium";
    fungalWarning =
      "Độ ẩm tương đối cao, cần theo dõi mặt dưới lá và gốc cây để phát hiện sớm dấu hiệu nấm bệnh.";
  }

  return {
    districtId: district.id,
    districtName: district.name,
    currentTemp: Math.round(metrics.currentTemp),
    currentHumidity: Math.round(metrics.currentHumidity),
    next12hRainProb: Math.round(metrics.next12hRainProb),
    next12hRainMm: Number(metrics.next12hRainMm.toFixed(1)),
    canSprayNow,
    sprayAdvice,
    fungalRisk,
    fungalWarning,
    daily: metrics.daily,
  };
}
```

- [ ] **Step 4: Create `src/app/api/weather/route.ts`**

```ts
import { NextResponse } from "next/server";
import { DAKLAK_DISTRICTS, getDistrictById } from "@/data/daklak-locations";
import { evaluateWeatherRisk } from "@/lib/weather/risk-engine";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const districtId = searchParams.get("district") || "bmt";
  const district = getDistrictById(districtId) || DAKLAK_DISTRICTS[0];

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}` +
      `&current=temperature_2m,relative_humidity_2m` +
      `&hourly=precipitation_probability,precipitation` +
      `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,relative_humidity_2m_mean` +
      `&timezone=Asia%2FHo_Chi_Minh&forecast_days=3`;

    const res = await fetch(url, { next: { revalidate: 1800 } });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const data = await res.json();

    const next12Probs: number[] = (data.hourly?.precipitation_probability ?? []).slice(0, 12);
    const next12Rain: number[] = (data.hourly?.precipitation ?? []).slice(0, 12);

    const next12hRainProb = next12Probs.length ? Math.max(...next12Probs) : 0;
    const next12hRainMm = next12Rain.reduce((sum, v) => sum + (v || 0), 0);

    const daily = (data.daily?.time ?? []).map((date: string, i: number) => ({
      date,
      tempMax: Math.round(data.daily.temperature_2m_max[i] ?? 28),
      tempMin: Math.round(data.daily.temperature_2m_min[i] ?? 19),
      precipSumMm: Number((data.daily.precipitation_sum[i] ?? 0).toFixed(1)),
      precipProbMax: Math.round(data.daily.precipitation_probability_max[i] ?? 0),
      humidityMean: Math.round(data.daily.relative_humidity_2m_mean?.[i] ?? data.current?.relative_humidity_2m ?? 75),
    }));

    const report = evaluateWeatherRisk(district, {
      currentTemp: data.current?.temperature_2m ?? 25,
      currentHumidity: data.current?.relative_humidity_2m ?? 75,
      next12hRainProb,
      next12hRainMm,
      daily,
    });

    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json(
      { error: "Không thể lấy dữ liệu thời tiết lúc này. Vui lòng thử lại sau.", detail: String(error) },
      { status: 502 }
    );
  }
}
```

- [ ] **Step 5: Run tests and commit**

Run: `npx vitest run tests/risk-engine.test.ts`
Expected: PASS (2 tests passed).

```powershell
git add src/lib/weather/risk-engine.ts src/app/api/weather/route.ts tests/risk-engine.test.ts
git commit -m "feat: add Open-Meteo weather route and fungal/spray risk engine"
```

---

### Task 5: AI Diagnosis Service (Structured Vision + RAG) & `/api/diagnose` Route

**Files:**
- Create: `src/lib/ai/diagnose-service.ts`
- Create: `src/app/api/diagnose/route.ts`
- Test: `tests/diagnose-service.test.ts`

- [ ] **Step 1: Write the failing test in `tests/diagnose-service.test.ts`**

```ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/diagnose-service.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/ai/diagnose-service.ts`**

```ts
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
```

- [ ] **Step 4: Create `src/app/api/diagnose/route.ts`**

```ts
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
      { error: "Chưa cấu hình GEMINI_API_KEY trên máy chủ (.env.local)." },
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
```

- [ ] **Step 5: Run tests and commit**

Run: `npx vitest run tests/diagnose-service.test.ts`
Expected: PASS (3 tests passed).

```powershell
git add src/lib/ai/diagnose-service.ts src/app/api/diagnose/route.ts tests/diagnose-service.test.ts
git commit -m "feat: add structured Gemini Vision + Dak Lak RAG diagnosis service and API"
```

---

### Task 6: Client Utilities (Journal Storage, Image Compression, Voice Hooks & Demo Samples)

**Files:**
- Create: `src/lib/storage/journal.ts`
- Create: `src/lib/image/compress.ts`
- Create: `src/lib/voice/useSpeech.ts`
- Create: `src/data/demo-samples.ts`
- Test: `tests/journal.test.ts`

- [ ] **Step 1: Write the failing test in `tests/journal.test.ts`**

```ts
import { describe, it, expect, beforeEach } from "vitest";
import { loadJournal, saveJournalEntry, deleteJournalEntry } from "@/lib/storage/journal";

describe("journal storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("saves, loads, and deletes journal entries in reverse chronological order", () => {
    const entry1 = saveJournalEntry({
      crop: "coffee",
      districtName: "TP. Buôn Ma Thuột",
      thumbnailDataUrl: "data:image/jpeg;base64,abc",
      diseaseName: "Bệnh rỉ sắt cà phê",
      severity: "medium",
      confidence: 88,
      notes: "Đã tỉa cành",
    });

    const list = loadJournal();
    expect(list).toHaveLength(1);
    expect(list[0].id).toBe(entry1.id);

    deleteJournalEntry(entry1.id);
    expect(loadJournal()).toHaveLength(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run tests/journal.test.ts`
Expected: FAIL with module not found.

- [ ] **Step 3: Implement `src/lib/storage/journal.ts`, `src/lib/image/compress.ts`, `src/lib/voice/useSpeech.ts`, and `src/data/demo-samples.ts`**

Create `src/lib/storage/journal.ts` (CRUD using `localStorage` key `daklak_agri_journal_v1`, max 30 entries).
Create `src/lib/image/compress.ts` (client-side `<canvas>` resize to max 1024px / quality 0.8 for upload and max 240px / quality 0.6 for journal thumbnail).
Create `src/lib/voice/useSpeech.ts` (safe client hooks `useVoiceInput` for `vi-VN` STT and `speakVietnamese` for `vi-VN` TTS with graceful fallback).
Create `src/data/demo-samples.ts` (3 built-in stage demo presets for Coffee Leaf Rust, Durian Phytophthora, and Pepper Quick Wilt with pre-generated diagnosis previews so the user can test & present even without internet).

- [ ] **Step 4: Run test and commit**

Run: `npx vitest run tests/journal.test.ts`
Expected: PASS (1 test passed).

```powershell
git add src/lib/storage/journal.ts src/lib/image/compress.ts src/lib/voice/useSpeech.ts src/data/demo-samples.ts tests/journal.test.ts
git commit -m "feat: add local journal storage, image compression, voice hooks, and demo presets"
```

---

### Task 7: Mobile-First Layout, PWA Manifest & Shared Components

**Files:**
- Create: `public/manifest.json`
- Modify: `src/app/layout.tsx`, `src/app/globals.css`
- Create: `src/components/BottomNav.tsx`, `src/components/CropSelector.tsx`, `src/components/DiagnosisCard.tsx`

- [ ] **Step 1: Add PWA manifest (`public/manifest.json`) and update `src/app/layout.tsx` & `src/app/globals.css`**
  - Vietnamese metadata: `"Bác Sĩ Vườn Đắk Lắk — AI Nông Nghiệp Tây Nguyên"`.
  - Mobile-first container (`max-w-md mx-auto min-h-dvh pb-24 bg-stone-50`), high-contrast emerald green (`#15803d`) + warm earth amber (`#b45309`), base font ≥ 16px, minimum button height 48px.

- [ ] **Step 2: Create `BottomNav.tsx`, `CropSelector.tsx`, and `DiagnosisCard.tsx`**
  - `BottomNav.tsx`: 4 fixed bottom tabs (`Khám cây`, `Thời tiết`, `Pha thuốc`, `Nhật ký`) with Lucide icons and clear Vietnamese labels.
  - `CropSelector.tsx`: 3 large touch-friendly buttons (`Cà phê`, `Sầu riêng`, `Hồ tiêu`).
  - `DiagnosisCard.tsx`: Displays validity rejection or structured diagnosis card with confidence badge, low-confidence yellow alert (< 60%), 🔊 TTS button, Organic vs Chemical tabs/sections, pre-harvest interval badge, weather advice banner, inline quick dosage calculator button, and "Lưu vào Nhật ký" button + BVTV safety disclaimer.

- [ ] **Step 3: Verify TypeScript compiles and commit**

Run: `npx tsc --noEmit`
Expected: Exit code 0.

```powershell
git add public/manifest.json src/app/layout.tsx src/app/globals.css src/components/
git commit -m "feat: add mobile-first layout, PWA manifest, and diagnosis UI components"
```

---

### Task 8: Implement All 4 App Pages

**Files:**
- Modify: `src/app/page.tsx` (Khám cây: District quick-bar + CropSelector + Camera/Upload + Voice Input + Demo Mode + DiagnosisCard)
- Create: `src/app/weather/page.tsx` (8-district selector + current spray status banner + fungal risk card + 3-day forecast list)
- Create: `src/app/calculator/page.tsx` (Crop + area/tree input + tank size 16L/200L + dosage per 16L + instant visual result)
- Create: `src/app/journal/page.tsx` (Saved garden journal history + searchable offline 18-disease handbook)

- [ ] **Step 1: Build `src/app/page.tsx`**
  - Integrates `CropSelector`, district weather summary banner, camera/gallery file input (`accept="image/*" capture="environment"`), client image compression, `vi-VN` voice microphone button, "Thử nhanh chế độ Demo" button, POST `/api/diagnose`, and `DiagnosisCard`.

- [ ] **Step 2: Build `src/app/weather/page.tsx`, `src/app/calculator/page.tsx`, and `src/app/journal/page.tsx`**
  - Each page uses large touch targets, clear Vietnamese copy for Đắk Lắk farmers, loading skeletons, and clean error states.

- [ ] **Step 3: Run full test suite and production build**

Run:
```powershell
npx vitest run
npm run build
```
Expected: All Vitest tests PASS and `next build` completes with exit code 0.

- [ ] **Step 4: Commit**

```powershell
git add src/app/
git commit -m "feat: implement diagnose, weather, calculator, and journal/handbook pages"
```

---

### Task 9: Draft Round 1 Competition Proposal (≤ 5 Pages)

**Files:**
- Create: `docs/vong-1-thuyet-minh-y-tuong.md`

- [ ] **Step 1: Write `docs/vong-1-thuyet-minh-y-tuong.md`**
  - Structured to fit cleanly within **5 A4 pages** when pasted into the school's Google Docs template:
    1. Thông tin chung & Tên sản phẩm
    2. Đặt vấn đề & Tính cấp thiết tại Đắk Lắk
    3. Giải pháp AI đề xuất & Điểm mới sáng tạo (Structured Vision + RAG 18 bệnh Đắk Lắk + Thời tiết Open-Meteo + Giọng nói tiếng Việt)
    4. Kiến trúc hệ thống, Công nghệ & Giao diện bản mẫu (kèm vị trí chèn ảnh chụp màn hình từ Web App vừa dựng)
    5. Kế hoạch phát triển, Tiêu chí thử nghiệm Vòng 2 (35–50 ảnh thực tế + khảo sát nông dân) & Tác động cộng đồng

- [ ] **Step 2: Commit**

```powershell
git add docs/vong-1-thuyet-minh-y-tuong.md
git commit -m "docs: add Round 1 competition idea proposal (<= 5 pages)"
```
