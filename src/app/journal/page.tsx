"use client";

import { useState, useEffect } from "react";
import { Trash2, BookOpen, History, Search } from "lucide-react";
import { loadJournal, deleteJournalEntry } from "@/lib/storage/journal";
import { ALL_DISEASES } from "@/data/diseases";
import type { CropType, JournalEntry } from "@/types/agri";

const CROP_LABEL: Record<CropType, string> = {
  coffee: "Cà phê",
  durian: "Sầu riêng",
  pepper: "Hồ tiêu",
};

export default function JournalPage() {
  const [tab, setTab] = useState<"journal" | "handbook">("journal");
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [filterCrop, setFilterCrop] = useState<CropType | "all">("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setEntries(loadJournal());
  }, []);

  const handleDelete = (id: string) => {
    deleteJournalEntry(id);
    setEntries(loadJournal());
  };

  const filteredDiseases = ALL_DISEASES.filter((d) => {
    const matchCrop = filterCrop === "all" || d.crop === filterCrop;
    const q = search.trim().toLowerCase();
    const matchText =
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.keySymptoms.some((s) => s.toLowerCase().includes(q));
    return matchCrop && matchText;
  });

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-stone-200/70 p-1">
        <button
          type="button"
          onClick={() => setTab("journal")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all ${
            tab === "journal" ? "bg-white text-emerald-800 shadow-xs" : "text-stone-600"
          }`}
        >
          <History className="h-4 w-4" />
          <span>Nhật ký vườn ({entries.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("handbook")}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition-all ${
            tab === "handbook" ? "bg-white text-emerald-800 shadow-xs" : "text-stone-600"
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Cẩm nang 18 bệnh</span>
        </button>
      </div>

      {tab === "journal" ? (
        <div className="space-y-3">
          {entries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center space-y-1">
              <p className="text-sm font-bold text-stone-700">Chưa có bản ghi nhật ký nào</p>
              <p className="text-xs text-stone-500">
                Sau khi chẩn đoán ở mục &quot;Khám cây&quot;, bấm &quot;Lưu nhật ký vườn&quot; để theo dõi sức khỏe cây sau 5–7 ngày.
              </p>
            </div>
          ) : (
            entries.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-xs"
              >
                {item.thumbnailDataUrl && (
                  <img
                    src={item.thumbnailDataUrl}
                    alt={item.diseaseName}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-stone-100"
                  />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-stone-900 leading-snug">
                      {item.diseaseName}
                    </h3>
                    <button
                      type="button"
                      aria-label="Xóa bản ghi"
                      onClick={() => handleDelete(item.id)}
                      className="text-stone-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs font-medium text-emerald-800">
                    {CROP_LABEL[item.crop]} • {item.districtName} • {item.confidence}%
                  </p>
                  <p className="text-xs text-stone-500">
                    {new Date(item.createdAt).toLocaleString("vi-VN")}
                  </p>
                  {item.notes && <p className="text-xs text-stone-700 line-clamp-2">{item.notes}</p>}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs text-stone-600">
            Kho tri thức 18 bệnh trọng điểm tại Đắk Lắk — <strong>tra cứu được ngay cả khi mất mạng ngoài rẫy</strong>.
          </p>

          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên bệnh hoặc triệu chứng (VD: rỉ sắt, xì mủ, vàng lá)..."
              className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(["all", "coffee", "durian", "pepper"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCrop(c)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold shrink-0 ${
                  filterCrop === c
                    ? "bg-emerald-700 text-white"
                    : "bg-white border border-stone-200 text-stone-700"
                }`}
              >
                {c === "all" ? "Tất cả (18)" : CROP_LABEL[c]}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredDiseases.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl border border-stone-200 bg-white p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                    {CROP_LABEL[d.crop]}
                  </span>
                  <span className="text-[11px] italic text-stone-500">{d.scientificName}</span>
                </div>
                <h3 className="text-sm font-bold text-stone-900">{d.name}</h3>
                <ul className="list-disc pl-4 text-xs text-stone-700 space-y-0.5">
                  {d.keySymptoms.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
                <p className="rounded-lg bg-emerald-50 p-2 text-xs text-emerald-900">
                  <strong>Hữu cơ:</strong> {d.organicTreatment[0]}
                </p>
                <p className="text-[11px] font-semibold text-amber-800">
                  Hoạt chất tham khảo: {d.chemicalTreatment.activeIngredients.join(", ")} (
                  {d.chemicalTreatment.dosagePer16L}
                  {d.chemicalTreatment.unit}/16L • Cách ly {d.chemicalTreatment.preHarvestIntervalDays} ngày)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
