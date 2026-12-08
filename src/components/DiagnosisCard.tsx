"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Volume2,
  VolumeX,
  AlertTriangle,
  Leaf,
  FlaskConical,
  CloudRain,
  BookmarkPlus,
  Check,
  Calculator,
  ShieldAlert,
} from "lucide-react";
import type { CropType, DiagnosisResult } from "@/types/agri";
import { speakVietnamese, stopSpeaking } from "@/lib/voice/useSpeech";

interface DiagnosisCardProps {
  crop: CropType;
  result: DiagnosisResult;
  onSaveJournal?: () => void;
  saved?: boolean;
}

const SEVERITY_BADGE = {
  low: { label: "Mức độ: Nhẹ", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  medium: { label: "Mức độ: Trung bình", cls: "bg-amber-100 text-amber-900 border-amber-200" },
  high: { label: "Mức độ: Nặng — Cần xử lý ngay", cls: "bg-red-100 text-red-800 border-red-200" },
};

export function DiagnosisCard({ crop, result, onSaveJournal, saved }: DiagnosisCardProps) {
  const [speaking, setSpeaking] = useState(false);

  if (!result.isValidImage) {
    return (
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 space-y-2">
        <div className="flex items-center gap-2 text-amber-900 font-bold text-base">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>Ảnh chưa đủ rõ để chẩn đoán</span>
        </div>
        <p className="text-sm text-amber-900/90 leading-relaxed">
          {result.invalidReason ||
            "Hệ thống chưa nhận diện được lá, thân hoặc quả cây trồng. Bác vui lòng chụp gần vết bệnh hơn (15–25cm) ở nơi đủ ánh sáng nhé."}
        </p>
      </div>
    );
  }

  const sev = SEVERITY_BADGE[result.severity];

  const handleToggleSpeak = () => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      const ok = speakVietnamese(result.spokenSummary);
      if (ok) {
        setSpeaking(true);
        setTimeout(() => setSpeaking(false), 18000);
      }
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="space-y-2 border-b border-stone-100 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${sev.cls}`}>
            {sev.label}
          </span>
          <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
            Độ tin cậy: {result.confidence}%
          </span>
        </div>
        <h2 className="text-xl font-bold text-stone-900">{result.diseaseName}</h2>

        {/* TTS button */}
        <button
          type="button"
          onClick={handleToggleSpeak}
          className={`flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
            speaking
              ? "bg-amber-600 text-white"
              : "bg-emerald-700 text-white hover:bg-emerald-800"
          }`}
        >
          {speaking ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          <span>{speaking ? "Dừng đọc kết quả" : "Nghe đọc kết quả bằng giọng nói"}</span>
        </button>
      </div>

      {/* Low confidence alert */}
      {result.lowConfidenceWarning && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          <strong>⚠️ Độ chắc chắn dưới 60%:</strong> Bác nên chụp thêm 1 góc rõ hơn hoặc tham khảo
          thêm cán bộ khuyến nông địa phương.
          {result.alternativeDiagnosis && (
            <p className="mt-1">
              <strong>Khả năng khác:</strong> {result.alternativeDiagnosis}
            </p>
          )}
        </div>
      )}

      {/* Observed symptoms */}
      {result.observedSymptoms.length > 0 && (
        <div className="space-y-1.5">
          <h3 className="text-sm font-bold text-stone-800">🔍 Dấu hiệu AI quan sát được:</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
            {result.observedSymptoms.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Weather advice */}
      {result.weatherAdvice && (
        <div className="flex gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-3 text-sm text-sky-950">
          <CloudRain className="h-5 w-5 shrink-0 text-sky-700 mt-0.5" />
          <div>
            <p className="font-bold">Lưu ý thời tiết:</p>
            <p className="mt-0.5 leading-relaxed">{result.weatherAdvice}</p>
          </div>
        </div>
      )}

      {/* Organic plan */}
      {result.organicPlan.length > 0 && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1.5">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-900">
            <Leaf className="h-4 w-4 text-emerald-700" />
            Phác đồ Hữu cơ & Biện pháp canh tác (Ưu tiên)
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-emerald-950">
            {result.organicPlan.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Chemical plan */}
      {result.chemicalPlan.length > 0 && (
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-stone-900">
            <FlaskConical className="h-4 w-4 text-amber-700" />
            Phác đồ Hóa học (Khi bệnh trung bình/nặng)
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-stone-700">
            {result.chemicalPlan.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2 pt-1 text-xs font-bold">
            <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-amber-900">
              Liều chuẩn: {result.dosagePer16L} {result.dosageUnit} / bình 16L
            </span>
            <span className="rounded-lg bg-red-100 px-2.5 py-1 text-red-800">
              Cách ly tối thiểu: {result.preHarvestIntervalDays} ngày
            </span>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2 pt-1">
        <Link
          href={`/calculator?crop=${crop}&dosage=${result.dosagePer16L}&unit=${result.dosageUnit}`}
          className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-emerald-700 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
        >
          <Calculator className="h-4 w-4" />
          <span>Tính liều pha</span>
        </Link>

        {onSaveJournal && (
          <button
            type="button"
            onClick={onSaveJournal}
            disabled={saved}
            className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
              saved
                ? "bg-stone-200 text-stone-600"
                : "bg-stone-900 text-white hover:bg-stone-800"
            }`}
          >
            {saved ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
            <span>{saved ? "Đã lưu nhật ký" : "Lưu nhật ký vườn"}</span>
          </button>
        )}
      </div>

      {/* Safety disclaimer */}
      <p className="flex items-start gap-1.5 rounded-lg bg-stone-100 p-2.5 text-[11px] text-stone-600 leading-relaxed">
        <ShieldAlert className="h-4 w-4 shrink-0 text-stone-500 mt-0.5" />
        <span>
          Thông tin mang tính hỗ trợ kỹ thuật nông nghiệp. Luôn đọc kỹ nhãn thuốc BVTV, mang đồ bảo
          hộ và tuân thủ đủ thời gian cách ly trước thu hoạch.
        </span>
      </p>
    </div>
  );
}
