"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Calculator, Droplets, FlaskConical, Trees } from "lucide-react";
import { CropSelector } from "@/components/CropSelector";
import { calculateDosage } from "@/lib/calculator/dosage";
import type { AreaUnit, CropType } from "@/types/agri";

function CalculatorContent() {
  const params = useSearchParams();
  const initCrop = (params.get("crop") as CropType) || "coffee";
  const initDosage = Number(params.get("dosage")) || 20;
  const initUnit = params.get("unit") === "g" ? "g" : "ml";

  const [crop, setCrop] = useState<CropType>(
    initCrop === "durian" || initCrop === "pepper" ? initCrop : "coffee"
  );
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("sao");
  const [amount, setAmount] = useState<string>("2");
  const [dosagePer16L, setDosagePer16L] = useState<string>(String(initDosage));
  const [dosageUnit, setDosageUnit] = useState<"ml" | "g">(initUnit);
  const [tankSize, setTankSize] = useState<16 | 200>(16);

  const result = calculateDosage({
    crop,
    amount: Number(amount) || 0,
    areaUnit,
    dosagePer16L: Number(dosagePer16L) || 0,
    dosageUnit,
    tankSizeLiters: tankSize,
  });

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-stone-900">Tính liều lượng pha thuốc chuẩn</h2>
        <p className="text-xs text-stone-600">
          Tránh pha quá liều gây cháy lá hoặc lãng phí thuốc theo đúng diện tích vườn Đắk Lắk.
        </p>
      </div>

      <CropSelector value={crop} onChange={setCrop} />

      <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-4">
        {/* Area unit & amount */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-stone-800">Quy mô cần phun</label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "trees", label: "Số gốc/trụ" },
                { id: "sao", label: "Sào (1.000m²)" },
                { id: "ha", label: "Héc-ta (ha)" },
              ] as const
            ).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setAreaUnit(u.id)}
                className={`min-h-[42px] rounded-xl border text-xs font-bold ${
                  areaUnit === u.id
                    ? "border-emerald-700 bg-emerald-50 text-emerald-900"
                    : "border-stone-200 bg-stone-50 text-stone-700"
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
          <input
            type="number"
            min="0"
            step="0.5"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-base font-bold text-stone-900"
          />
        </div>

        {/* Dosage per 16L */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-stone-800">
            Liều lượng khuyến cáo trên 1 bình 16 lít
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={dosagePer16L}
              onChange={(e) => setDosagePer16L(e.target.value)}
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2.5 text-base font-bold text-stone-900"
            />
            <select
              value={dosageUnit}
              onChange={(e) => setDosageUnit(e.target.value === "g" ? "g" : "ml")}
              className="rounded-xl border border-stone-300 bg-stone-50 px-3 font-bold text-stone-800"
            >
              <option value="ml">ml (dạng lỏng)</option>
              <option value="g">gram (dạng bột)</option>
            </select>
          </div>
        </div>

        {/* Tank size */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-stone-800">Dụng cụ pha</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTankSize(16)}
              className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                tankSize === 16
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-200 bg-stone-50 text-stone-700"
              }`}
            >
              Bình đeo vai (16 Lít)
            </button>
            <button
              type="button"
              onClick={() => setTankSize(200)}
              className={`min-h-[44px] rounded-xl border text-xs font-bold ${
                tankSize === 200
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-200 bg-stone-50 text-stone-700"
              }`}
            >
              Phuy lớn (200 Lít)
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 space-y-3">
        <div className="flex items-center gap-2 font-bold text-emerald-950">
          <Calculator className="h-5 w-5 text-emerald-700" />
          <span>Kết quả pha chế ước tính</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-white p-3">
            <div className="flex items-center gap-1 text-xs text-stone-500">
              <FlaskConical className="h-3.5 w-3.5 text-amber-600" />
              <span>Tổng lượng thuốc</span>
            </div>
            <p className="mt-1 text-xl font-bold text-amber-700">
              {result.totalChemicalAmount} {result.dosageUnit}
            </p>
          </div>

          <div className="rounded-xl bg-white p-3">
            <div className="flex items-center gap-1 text-xs text-stone-500">
              <Droplets className="h-3.5 w-3.5 text-sky-600" />
              <span>Tổng lượng nước</span>
            </div>
            <p className="mt-1 text-xl font-bold text-sky-700">{result.totalWaterLiters} Lít</p>
          </div>

          <div className="rounded-xl bg-white p-3">
            <p className="text-xs text-stone-500">Số {tankSize === 16 ? "bình 16L" : "phuy 200L"}</p>
            <p className="mt-1 text-xl font-bold text-emerald-800">{result.tankCount}</p>
          </div>

          <div className="rounded-xl bg-white p-3">
            <div className="flex items-center gap-1 text-xs text-stone-500">
              <Trees className="h-3.5 w-3.5 text-emerald-600" />
              <span>Ước tính số cây</span>
            </div>
            <p className="mt-1 text-xl font-bold text-stone-800">{result.estimatedTrees}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CalculatorPage() {
  return (
    <Suspense fallback={<div className="p-4 text-sm text-stone-500">Đang tải bộ tính...</div>}>
      <CalculatorContent />
    </Suspense>
  );
}
