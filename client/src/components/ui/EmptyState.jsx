import React from "react";
import { IconWorkout, IconFood, IconWeight, IconDashboard } from "../Icons";

/**
 * EmptyState — warm, informative empty / no-data state.
 * Uses a warm surface container with icon, title, description, and optional action CTA.
 */

const ICON_MAP = {
  workout: IconWorkout,
  food: IconFood,
  weight: IconWeight,
  dashboard: IconDashboard,
};

export default function EmptyState({
  icon = "dashboard",
  title,
  description,
  action,
  className = "",
}) {
  const IconComponent = typeof icon === "string" ? ICON_MAP[icon] || IconDashboard : icon;

  return (
    <div className={`flex flex-col items-center justify-center py-14 px-6 text-center rounded-ft-lg bg-ft-surface-2/40 border border-ft-line/50 ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-ft-surface-3 border border-ft-line flex items-center justify-center text-ft-muted mb-5">
        <IconComponent className="w-6 h-6" />
      </div>
      {title && (
        <h3 className="font-display text-base font-bold text-ft-text mb-1.5">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-ft-muted max-w-sm leading-relaxed">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
