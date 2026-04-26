"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { ChartNoAxesCombined, LayoutDashboard, Mic2, Sparkles } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: Sparkles },
  { href: "/results", label: "Results", icon: LayoutDashboard },
  { href: "/insights", label: "Insights", icon: ChartNoAxesCombined },
  { href: "/punjabi", label: "Punjabi", icon: Mic2 },
  { href: "/hindi", label: "Hindi", icon: Mic2 },
  { href: "/bengali", label: "Bengali", icon: Mic2 }
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 mx-auto max-w-7xl px-6 py-6 md:px-10 xl:px-14">
      <div className="flex flex-col gap-4 rounded-[1.8rem] border border-white/10 bg-[rgba(8,16,28,0.78)] px-5 py-4 shadow-[0_20px_80px_rgba(3,8,20,0.45)] backdrop-blur-2xl md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#f6ad55,#34d399)] text-slate-950 shadow-lg">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-orange-100/70">Agentic SER</p>
            <p className="text-sm font-medium text-white">Multilingual emotion intelligence</p>
          </div>
        </Link>

        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition",
                  isActive
                    ? "border-orange-300/40 bg-orange-300/12 text-white"
                    : "border-white/8 bg-white/[0.03] text-slate-300 hover:border-emerald-300/30 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
