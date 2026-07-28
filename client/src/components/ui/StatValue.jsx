import React from "react";

/**
 * StatValue — large numeric stat display.
 * Value in font-display, unit in font-mono --faint, label in font-mono --muted.
 */
export default function StatValue({
  value,
  unit,
  label,
  sublabel,
  size = "md",
  className = "",
}) {
  const valueSizes = {
    sm: "text-xl",
    md: "text-3xl",
    lg: "text-4xl",
  };

  return (
    <div className={className}>
      <div className="flex items-baseline gap-1.5">
        <span className={`font-display font-bold text-ft-text tracking-tight ${valueSizes[size] || valueSizes.md}`}>
          {value ?? "—"}
        </span>
        {unit && (
          <span className="font-mono text-xs text-ft-faint">{unit}</span>
        )}
      </div>
      {label && (
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-muted mt-0.5">
          {label}
        </div>
      )}
      {sublabel && (
        <div className="text-[11px] text-ft-faint mt-0.5">{sublabel}</div>
      )}
    </div>
  );
}
