import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  hint: string;
  tone?: "accent" | "success" | "warning" | "neutral";
  icon?: ReactNode;
}

export function StatCard({
  label,
  value,
  hint,
  tone = "accent",
  icon,
}: StatCardProps) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__header">
        <span>{label}</span>
        {icon ? <span className="stat-card__icon">{icon}</span> : null}
      </div>
      <strong>{value}</strong>
      <p>{hint}</p>
    </article>
  );
}
