"use client";

import type { CropType } from "@/types/agri";

const CROPS: { id: CropType; label: string; emoji: string }[] = [
  { id: "coffee", label: "Cà phê", emoji: "☕" },
  { id: "durian", label: "Sầu riêng", emoji: "🍈" },
  { id: "pepper", label: "Hồ tiêu", emoji: "🌱" },
];

interface CropSelectorProps {
  value: CropType;
  onChange: (crop: CropType) => void;
}

export function CropSelector({ value, onChange }: CropSelectorProps) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {CROPS.map((crop) => {
        const active = value === crop.id;
        return (
          <button
            key={crop.id}
            type="button"
            onClick={() => onChange(crop.id)}
            className={`flex min-h-[54px] flex-col items-center justify-center rounded-xl border-2 px-2 py-2 text-sm font-bold transition-all ${
              active
                ? "border-emerald-700 bg-emerald-50 text-emerald-900 shadow-sm"
                : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
            }`}
          >
            <span className="text-lg leading-none">{crop.emoji}</span>
            <span className="mt-1">{crop.label}</span>
          </button>
        );
      })}
    </div>
  );
}
