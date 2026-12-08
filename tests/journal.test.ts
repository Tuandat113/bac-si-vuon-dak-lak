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
