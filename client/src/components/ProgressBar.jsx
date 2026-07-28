import React from "react";

export default function ProgressBar({ value = 0, label, rightLabel, tone = "emerald" }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const bar =
    tone === "cyan"
      ? "from-ft-ember400 to-emerald-400"
      : tone === "rose"
        ? "from-ft-red400 to-fuchsia-400"
        : "from-ft-green400 to-cyan-400";

  return (
    <div className="rounded-2xl border border-ft-line bg-ft-bg/40 p-4 shadow-ft">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-ft-muted">{label}</div>
        {rightLabel ? <div className="text-xs text-ft-muted">{rightLabel}</div> : null}
      </div>
      <div className="mt-3 h-3 w-full rounded-full bg-ft-surface-2/70">
        <div
          className={`h-3 rounded-full bg-gradient-to-r ${bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-ft-muted">{pct}%</div>
    </div>
  );
}
