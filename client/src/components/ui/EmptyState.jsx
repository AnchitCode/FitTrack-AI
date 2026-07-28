import React from "react";
import { IconWorkout, IconFood, IconWeight, IconDashboard } from "../Icons";

/**
 * EmptyState — centered empty / no-data state using the real Icon system.
 * No production emoji. Uses existing icon components from Icons.jsx.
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
    <div className={`flex flex-col items-center justify-center py-16 px-6 text-center ${className}`}>
      <div className="w-14 h-14 rounded-2xl bg-ft-surface-2 border border-ft-line flex items-center justify-center text-ft-faint mb-5">
        <IconComponent className="w-7 h-7" />
      </div>
      {title && (
        <h3 className="font-display text-base font-bold text-ft-text mb-1.5">{title}</h3>
      )}
      {description && (
        <p className="text-sm text-ft-muted max-w-xs">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
