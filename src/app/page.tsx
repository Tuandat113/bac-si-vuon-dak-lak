"use client";

import { useState, useEffect, useRef } from "react";
import { Camera, Mic, MicOff, Sparkles, MapPin, Loader2, Upload, PlayCircle } from "lucide-react";
import { CropSelector } from "@/components/CropSelector";
import { DiagnosisCard } from "@/components/DiagnosisCard";
import { DAKLAK_DISTRICTS } from "@/data/daklak-locations";
import { DEMO_SAMPLES } from "@/data/demo-samples";
import { compressImageFile } from "@/lib/image/compress";
import { useVoiceInput } from "@/lib/voice/useSpeech";
import { saveJournalEntry } from "@/lib/storage/journal";
import type { CropType, DiagnosisResult, WeatherRiskReport } from "@/types/agri";

export default function DiagnosePage() {
  const [crop, setCrop] = useState<CropType>("coffee");
  const [districtId, setDistrictId] = useState("bmt");
  const [weather, setWeather] = useState<WeatherRiskReport | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");
  const [imageBase64, setImageBase64] = useState<string>("");
  const [symptoms, setSymptoms] = useState<string>("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [saved, setSaved] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const { supported: voiceSupported, listening, toggleListening } = useVoiceInput((text) => {
    setSymptoms((prev) => (prev ? `${prev} ${text}` : text));
  });

  useEffect(() => {
    let active = true;
    fetch(`/api/weather?district=${districtId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && !data.error) setWeather(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [districtId]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);
    setSaved(false);
    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed.dataUrl);
      setThumbnailUrl(compressed.thumbnailDataUrl);
      setImageBase64(compressed.base64);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không thể xử lý ảnh.");
    }
  };

  const handleDiagnose = async () => {
    if (!imageBase64) {
      setError("Bác vui lòng chụp hoặc chọn ảnh lá/thân/quả cây trước nhé.");
      return;
    }
    setLoading(true);
    setError("");
    setSaved(false);
    try {
      const weatherSummary = weather
        ? `${weather.districtName}: ${weather.currentTemp}°C, ẩm độ ${weather.currentHumidity}%, xác suất mưa 12h tới ${weather.next12hRainProb}%. ${weather.sprayAdvice}`
        : "";

      const res = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crop,
          imageBase64,
          mimeType: "image/jpeg",
          userSymptoms: symptoms,
          weatherSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Không thể chẩn đoán lúc này.");
        return;
      }
      setResult(data);
    } catch {
      setError("Mất kết nối mạng. Bác kiểm tra lại 4G/Wi-Fi hoặc thử chế độ Demo.");
    } finally {
      setLoading(false);
    }
  };

  const handleRunDemo = () => {
    const sample = DEMO_SAMPLES[crop];
    setError("");
    setSaved(false);
    setPreviewUrl(sample.svgPreview);
    setThumbnailUrl(sample.svgPreview);
    setImageBase64("");
    setSymptoms(sample.userSymptoms);
    setResult({
      ...sample.result,
      weatherAdvice: weather ? weather.sprayAdvice : sample.result.weatherAdvice,
    });
  };

  const handleSaveJournal = () => {
    if (!result || !result.isValidImage) return;
    const districtName =
      DAKLAK_DISTRICTS.find((d) => d.id === districtId)?.name || "Đắk Lắk";
    saveJournalEntry({
      crop,
      districtName,
      thumbnailDataUrl: thumbnailUrl || previewUrl,
      diseaseName: result.diseaseName,
      severity: result.severity,
      confidence: result.confidence,
      notes: symptoms || "Đã chẩn đoán bằng Bác Sĩ Vườn AI",
    });
    setSaved(true);
  };

  return (
    <div className="space-y-4">
      {/* District & Quick Weather Banner */}
      <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="district-select" className="flex items-center gap-1.5 text-xs font-bold text-stone-600">
            <MapPin className="h-4 w-4 text-emerald-700" />
            Khu vực vườn:
          </label>
          <select
            id="district-select"
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            className="rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs font-bold text-stone-800"
          >
            {DAKLAK_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {weather && (
          <div
            className={`rounded-xl px-3 py-2 text-xs font-medium ${
              weather.canSprayNow
                ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
                : "bg-amber-50 text-amber-900 border border-amber-200"
            }`}
          >
            <strong>
              {weather.currentTemp}°C • Ẩm {weather.currentHumidity}% • Mưa 12h tới: {weather.next12hRainProb}%
            </strong>{" "}
            — {weather.canSprayNow ? "Thuận lợi phun thuốc" : "Chưa nên phun thuốc"}
          </div>
        )}
      </div>

      {/* Step 1: Crop Selector */}
      <section className="space-y-2">
        <h2 className="text-sm font-bold text-stone-800">1. Chọn loại cây cần khám</h2>
        <CropSelector value={crop} onChange={setCrop} />
      </section>

      {/* Step 2: Camera / Upload */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-800">2. Chụp hoặc chọn ảnh cây bệnh</h2>
          <button
            type="button"
            onClick={handleRunDemo}
            className="flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-200"
          >
            <PlayCircle className="h-3.5 w-3.5" />
            <span>Thử mẫu Demo</span>
          </button>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        {previewUrl ? (
          <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-900">
            <img
              src={previewUrl}
              alt="Ảnh cây trồng cần chẩn đoán"
              className="max-h-64 w-full object-contain"
            />
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="absolute bottom-2 right-2 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-bold text-white"
            >
              Đổi ảnh khác
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-50/70 p-3 text-sm font-bold text-emerald-900 hover:bg-emerald-100/70"
            >
              <Camera className="h-6 w-6 text-emerald-700" />
              <span>Chụp ảnh ngay</span>
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-stone-300 bg-white p-3 text-sm font-bold text-stone-700 hover:bg-stone-50"
            >
              <Upload className="h-6 w-6 text-stone-600" />
              <span>Chọn từ thư viện</span>
            </button>
          </div>
        )}
      </section>

      {/* Step 3: Voice / Text Symptoms */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-stone-800">3. Mô tả thêm (không bắt buộc)</h2>
          {voiceSupported && (
            <button
              type="button"
              onClick={toggleListening}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                listening
                  ? "bg-red-600 text-white animate-pulse"
                  : "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
              }`}
            >
              {listening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              <span>{listening ? "Đang nghe..." : "Nói tiếng Việt"}</span>
            </button>
          )}
        </div>
        <textarea
          rows={2}
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="VD: Lá có đốm vàng cam mặt dưới, bị rụng nhiều sau mấy trận mưa..."
          className="w-full rounded-xl border border-stone-300 bg-white p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:outline-none"
        />
      </section>

      {/* Submit */}
      <button
        type="button"
        disabled={loading}
        onClick={handleDiagnose}
        className="flex w-full min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-base font-bold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>AI đang phân tích ảnh cây...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-5 w-5" />
            <span>Chẩn đoán bệnh bằng AI</span>
          </>
        )}
      </button>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-800">
          {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <DiagnosisCard
          crop={crop}
          result={result}
          onSaveJournal={handleSaveJournal}
          saved={saved}
        />
      )}
    </div>
  );
}
