import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  inverted?: boolean;
}

export default function StatCard({
  label,
  value,
  description,
  icon,
  inverted = false,
}: StatCardProps) {
  return (
    <div
      className={`group rounded-2xl p-6 transition-all duration-300 card-hover-lift ${
        inverted
          ? "bg-slate-800/90 border border-slate-700/80 text-white hover:border-[#0052FF]"
          : "bg-white border border-slate-200 text-slate-900 shadow-sm hover:border-[#0052FF]/40"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0052FF] to-[#4D7CFF] flex items-center justify-center text-white text-lg shadow-sm group-hover:scale-110 transition-transform">
          {icon}
        </span>
        <span
          className={`font-mono text-xs uppercase tracking-widest ${
            inverted ? "text-slate-400" : "text-slate-500"
          }`}
        >
          Metric
        </span>
      </div>

      <div
        className={`font-display text-4xl font-normal tracking-tight mb-1 ${
          inverted ? "text-white" : "text-slate-900"
        }`}
      >
        {value}
      </div>

      <div
        className={`font-sans text-sm font-semibold mb-2 ${
          inverted ? "text-slate-200" : "text-slate-800"
        }`}
      >
        {label}
      </div>

      {description && (
        <p
          className={`text-xs leading-relaxed ${
            inverted ? "text-slate-400" : "text-slate-500"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
