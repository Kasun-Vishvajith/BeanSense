interface StatCardProps {
  label: string;
  value: string | number;
  description?: string;
  icon?: string;
}

export default function StatCard({
  label,
  value,
  description,
  icon = "⚡",
}: StatCardProps) {
  return (
    <div className="stat-card glass-card-interactive">
      <div className="stat-card-header">
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {description && <div className="stat-description">{description}</div>}
    </div>
  );
}
