interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: string;
  color?: "blue" | "green" | "amber" | "cyan";
}

export default function StatCard({
  label,
  value,
  description,
  icon = "⚡",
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
