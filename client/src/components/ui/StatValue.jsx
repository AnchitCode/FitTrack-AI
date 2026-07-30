import React from "react";

/**
 * StatValue — renders a numeric stat with display font and unit label.
 * Uses Bricolage Grotesque for the main value.
 */
export default function StatValue({
  value,
  unit,
  label,
  sublabel,
  className = "",
  valueClass = "text-ft-text",
}) {
  return (
    <div className={className}>
      <div className={`font-display text-2xl font-bold tracking-tight ${valueClass}`}>
        {value ?? "—"}
        {unit && <span className="text-sm font-medium text-ft-muted ml-1">{unit}</span>}
      </div>
      {label && (
        <div className="text-[11px] font-semibold text-ft-faint uppercase tracking-wider font-mono mt-0.5">
          {label}
        </div>
      )}
      {sublabel && (
        <div className="text-xs text-ft-muted mt-0.5">{sublabel}</div>
      )}
    </div>
  );
}
