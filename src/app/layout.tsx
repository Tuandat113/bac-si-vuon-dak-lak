import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bác Sĩ Vườn Đắk Lắk — AI Nông Nghiệp Tây Nguyên",
  description:
    "Ứng dụng AI hỗ trợ nông dân Đắk Lắk chẩn đoán sâu bệnh Cà phê, Sầu riêng, Hồ tiêu qua ảnh & giọng nói, cảnh báo thời tiết và tính liều lượng thuốc.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#15803d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${beVietnamPro.className} bg-stone-100 text-stone-900 antialiased`}>
        <div className="mx-auto min-h-dvh max-w-md bg-stone-50 shadow-sm pb-24">
          <header className="sticky top-0 z-30 bg-emerald-800 px-4 py-3 text-white shadow">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-lg font-bold tracking-tight">🌿 Bác Sĩ Vườn Đắk Lắk</h1>
                <p className="text-xs text-emerald-100">Trợ lý AI Cà phê • Sầu riêng • Hồ tiêu</p>
              </div>
              <span className="rounded-full bg-emerald-700/80 px-2.5 py-1 text-[11px] font-medium text-emerald-50 border border-emerald-600">
                UDA AI 2026
              </span>
            </div>
          </header>
          <main className="px-4 py-4">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
