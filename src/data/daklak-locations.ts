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
