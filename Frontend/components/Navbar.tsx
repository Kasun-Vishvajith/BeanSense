"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Cpu } from "lucide-react";
import { fetchHealth } from "@/lib/api";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/predict", label: "Predictor" },
  { href: "/batch", label: "Bulk CSV" },
  { href: "/about-beans", label: "About Beans" },
  { href: "/about-model", label: "About Model" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    fetchHealth()
      .then((data) => {
        if (data.loaded || data.status === "healthy" || data.status === "ok") {
          setApiOnline(true);
        } else {
          setApiOnline(false);
        }
      })
      .catch(() => setApiOnline(false));
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0052FF] to-[#4D7CFF] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-xl font-normal tracking-tight text-slate-900 group-hover:text-[#0052FF] transition-colors">
              BeanSense
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-slate-100 text-[#0052FF]"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Status Badge & Mobile Menu Button */}
        <div className="flex items-center gap-3">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 bg-slate-50/80 font-mono text-xs text-slate-600 shadow-2xs"
            title={
              apiOnline === true
                ? "Backend service is live and ready"
                : apiOnline === false
                ? "Backend service offline or unreachable"
                : "Checking backend status..."
            }
          >
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  apiOnline === true
                    ? "animate-ping bg-emerald-400"
                    : apiOnline === false
                    ? "bg-rose-400"
                    : "bg-amber-400"
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  apiOnline === true
                    ? "bg-emerald-500"
                    : apiOnline === false
                    ? "bg-rose-500"
                    : "bg-amber-500"
                }`}
              />
            </span>
            <span>
              {apiOnline === true
                ? "API LIVE"
                : apiOnline === false
                ? "API OFFLINE"
                : "CHECKING..."}
            </span>
          </div>
        </div>
      </div>

      {/* Mobile Sub-Navbar */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-100 px-2 py-2 bg-white/95">
        {NAV_LINKS.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                isActive
                  ? "bg-slate-100 text-[#0052FF]"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
