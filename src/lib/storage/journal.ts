import type { JournalEntry } from "@/types/agri";

const STORAGE_KEY = "daklak_agri_journal_v1";
const MAX_ENTRIES = 30;

export function loadJournal(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveJournalEntry(
  input: Omit<JournalEntry, "id" | "createdAt">
): JournalEntry {
  const entry: JournalEntry = {
    ...input,
    id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };

  const current = loadJournal();
  const next = [entry, ...current].slice(0, MAX_ENTRIES);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
  return entry;
}

export function deleteJournalEntry(id: string): void {
  const current = loadJournal();
  const next = current.filter((item) => item.id !== id);
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
}
