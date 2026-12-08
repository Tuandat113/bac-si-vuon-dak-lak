"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, CloudRain, Calculator, BookOpen } from "lucide-react";

const TABS = [
  { href: "/", label: "Khám cây", icon: Camera },
  { href: "/weather", label: "Thời tiết", icon: CloudRain },
  { href: "/calculator", label: "Pha thuốc", icon: Calculator },
  { href: "/journal", label: "Nhật ký", icon: BookOpen },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-stone-200 bg-white/95 backdrop-blur"
    >
      <div className="grid grid-cols-4">
        {TABS.map((tab) => {
          const active = pathname === tab.href;
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "text-emerald-700 bg-emerald-50/70 border-t-2 border-emerald-700"
                  : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
