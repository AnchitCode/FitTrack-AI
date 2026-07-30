import React from "react";

/**
 * StatusBadge — renders a coloured pill for every real status
 * used across workout plans, reviews, proposals, and activity records.
 */

const STATUS_CONFIG = {
  /* Success / positive */
  completed:  { label: "Completed",  bg: "bg-ft-green/10", border: "border-ft-green/20", text: "text-ft-green",  dot: "bg-ft-green" },
  approved:   { label: "Approved",   bg: "bg-ft-green/10", border: "border-ft-green/20", text: "text-ft-green",  dot: "bg-ft-green" },
  active:     { label: "Active",     bg: "bg-ft-green/10", border: "border-ft-green/20", text: "text-ft-green",  dot: "bg-ft-green" },

  /* Primary / in-progress */
  in_progress: { label: "In Progress", bg: "bg-ft-ember/10", border: "border-ft-ember/20", text: "text-ft-ember", dot: "bg-ft-ember" },
  scheduled:   { label: "Scheduled",   bg: "bg-ft-gold/10",  border: "border-ft-gold/20",  text: "text-ft-gold",  dot: "bg-ft-gold" },
  pending:     { label: "Pending",     bg: "bg-ft-gold/10",  border: "border-ft-gold/20",  text: "text-ft-gold",  dot: "bg-ft-gold" },

  /* Warning / informational */
  partial:           { label: "Partial",           bg: "bg-ft-gold/10",  border: "border-ft-gold/20",  text: "text-ft-gold",  dot: "bg-ft-gold" },
  coming_soon:       { label: "Coming Soon",       bg: "bg-ft-gold/10",  border: "border-ft-gold/20",  text: "text-ft-gold",  dot: "bg-ft-gold" },
  insufficient_data: { label: "Insufficient Data", bg: "bg-ft-surface-2", border: "border-ft-line", text: "text-ft-muted", dot: "bg-ft-muted" },
  stale:             { label: "Stale",             bg: "bg-ft-surface-2", border: "border-ft-line", text: "text-ft-muted", dot: "bg-ft-muted" },
  draft:             { label: "Draft",             bg: "bg-ft-surface-2", border: "border-ft-line", text: "text-ft-muted", dot: "bg-ft-muted" },
  rest_day:          { label: "Rest Day",          bg: "bg-ft-surface-2", border: "border-ft-line", text: "text-ft-muted", dot: "bg-ft-muted" },
  not_started:       { label: "Not Started",       bg: "bg-ft-surface-2", border: "border-ft-line", text: "text-ft-faint", dot: "bg-ft-faint" },

  /* Destructive / negative */
  rejected: { label: "Rejected", bg: "bg-ft-red/10", border: "border-ft-red/20", text: "text-ft-red", dot: "bg-ft-red" },
  missed:   { label: "Missed",   bg: "bg-ft-red/10", border: "border-ft-red/20", text: "text-ft-red", dot: "bg-ft-red" },
  skipped:  { label: "Skipped",  bg: "bg-ft-surface-2", border: "border-ft-red/20", text: "text-ft-red", dot: "bg-ft-red" },
  expired:  { label: "Expired",  bg: "bg-ft-surface-2", border: "border-ft-red/20", text: "text-ft-red", dot: "bg-ft-red" },
};

export default function StatusBadge({ status, label: overrideLabel, size = "sm", className = "" }) {
  const config = STATUS_CONFIG[status] || {
    label: status || "Unknown",
    bg: "bg-ft-surface-2",
    border: "border-ft-line",
    text: "text-ft-muted",
    dot: "bg-ft-muted",
  };

  const displayLabel = overrideLabel || config.label;
  const sizeClass = size === "xs"
    ? "px-2 py-0.5 text-[10px]"
    : "px-2.5 py-1 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${config.bg} ${config.border} ${config.text} ${sizeClass} font-mono font-semibold uppercase tracking-wider ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot} flex-shrink-0`} aria-hidden="true" />
      {displayLabel}
    </span>
  );
}
