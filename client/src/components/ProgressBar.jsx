import React from "react";

export default function ProgressBar({ value = 0, label, rightLabel, tone = "emerald" }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const bar =
    tone === "cyan"
      ? "from-cyan-400 to-emerald-400"
      : tone === "rose"
        ? "from-rose-400 to-fuchsia-400"
        : "from-emerald-400 to-cyan-400";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</div>
        {rightLabel ? <div className="text-xs text-slate-400">{rightLabel}</div> : null}
      </div>
      <div className="mt-3 h-3 w-full rounded-full bg-slate-800/70">
        <div
          className={`h-3 rounded-full bg-gradient-to-r ${bar} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-slate-400">{pct}%</div>
    </div>
  );
}
