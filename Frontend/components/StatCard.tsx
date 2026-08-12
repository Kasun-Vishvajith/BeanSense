import React from "react";
import { Zap } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: React.ReactNode;
  color?: "blue" | "green" | "amber" | "cyan";
}

export default function StatCard({
  label,
  value,
  description,
  icon = <Zap className="w-6 h-6 text-amber-500" />,
  color,
}: StatCardProps) {
  const colorClass = color ? `stat-${color}` : "";

  return (
    <div className={`stat-card ${colorClass}`}>
      <div className="stat-card-header">
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {description && <div className="stat-description">{description}</div>}
    </div>
  );
}
