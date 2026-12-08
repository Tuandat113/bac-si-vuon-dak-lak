"use client";

import { useState, useEffect } from "react";
import { CloudRain, Droplets, Thermometer, ShieldAlert, CheckCircle2, Loader2 } from "lucide-react";
import { DAKLAK_DISTRICTS } from "@/data/daklak-locations";
import type { WeatherRiskReport } from "@/types/agri";

const RISK_STYLE = {
  low: { label: "Nguy cơ nấm bệnh: THẤP", cls: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  medium: { label: "Nguy cơ nấm bệnh: TRUNG BÌNH", cls: "border-amber-200 bg-amber-50 text-amber-900" },
  high: { label: "Nguy cơ nấm bệnh: CAO", cls: "border-red-200 bg-red-50 text-red-900" },
};

export default function WeatherPage() {
  const [districtId, setDistrictId] = useState("bmt");
  const [report, setReport] = useState<WeatherRiskReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetch(`/api/weather?district=${districtId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data.error) {
          setError(data.error);
          setReport(null);
        } else {
          setReport(data);
        }
      })
      .catch(() => {
        if (active) setError("Không thể kết nối máy chủ thời tiết.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [districtId]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-stone-900">Thời tiết & Lịch phun thuốc Đắk Lắk</h2>
        <p className="text-xs text-stone-600">
          Dữ liệu thời tiết thực tế từ Open-Meteo giúp chọn giờ phun thuốc hiệu quả và phòng nấm sớm.
        </p>
      </div>

      {/* District grid */}
      <div className="grid grid-cols-2 gap-2">
        {DAKLAK_DISTRICTS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDistrictId(d.id)}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors ${
              districtId === d.id
                ? "border-emerald-700 bg-emerald-700 text-white"
                : "border-stone-200 bg-white text-stone-800 hover:bg-stone-50"
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-white p-8 text-sm text-stone-600">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
          <span>Đang tải thời tiết Đắk Lắk...</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>
      )}

      {report && !loading && (
        <div className="space-y-3">
          {/* Current metrics */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-3 text-center">
              <Thermometer className="mx-auto h-5 w-5 text-amber-600" />
              <p className="mt-1 text-lg font-bold text-stone-900">{report.currentTemp}°C</p>
              <p className="text-[11px] text-stone-500">Nhiệt độ</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-3 text-center">
              <Droplets className="mx-auto h-5 w-5 text-sky-600" />
              <p className="mt-1 text-lg font-bold text-stone-900">{report.currentHumidity}%</p>
              <p className="text-[11px] text-stone-500">Độ ẩm</p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-3 text-center">
              <CloudRain className="mx-auto h-5 w-5 text-blue-700" />
              <p className="mt-1 text-lg font-bold text-stone-900">{report.next12hRainProb}%</p>
              <p className="text-[11px] text-stone-500">Mưa 12h tới</p>
            </div>
          </div>

          {/* Spray advice */}
          <div
            className={`rounded-2xl border-2 p-4 ${
              report.canSprayNow
                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                : "border-amber-300 bg-amber-50 text-amber-950"
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-sm">
              {report.canSprayNow ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              ) : (
                <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0" />
              )}
              <span>{report.canSprayNow ? "THUẬN LỢI PHUN THUỐC" : "KHÔNG NÊN PHUN THUỐC LÚC NÀY"}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed">{report.sprayAdvice}</p>
          </div>

          {/* Fungal risk */}
          <div className={`rounded-2xl border p-4 ${RISK_STYLE[report.fungalRisk].cls}`}>
            <p className="text-sm font-bold">{RISK_STYLE[report.fungalRisk].label}</p>
            <p className="mt-1 text-sm leading-relaxed">{report.fungalWarning}</p>
          </div>

          {/* 3-day forecast */}
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-stone-900">Dự báo 3 ngày tới</h3>
            {report.daily.map((day) => (
              <div
                key={day.date}
                className="flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs"
              >
                <span className="font-bold text-stone-800">{day.date}</span>
                <span className="text-stone-600">
                  {day.tempMin}° – {day.tempMax}°C
                </span>
                <span className="font-semibold text-sky-700">
                  Mưa {day.precipProbMax}% ({day.precipSumMm}mm)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
