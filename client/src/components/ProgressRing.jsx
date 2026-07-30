import React, { useEffect, useState } from "react";

export default function ProgressRing({ value = 0, label, sublabel, tone = "emerald" }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 100);
  }, []);

  const config =
    tone === "ember"
      ? { stroke: "var(--ember)", shadow: "drop-shadow(0 0 8px rgba(255,106,57,0.4))", text: "text-ft-ember" }
      : tone === "gold"
        ? { stroke: "var(--gold)", shadow: "drop-shadow(0 0 8px rgba(245,185,66,0.4))", text: "text-ft-gold" }
        : tone === "red"
          ? { stroke: "var(--red)", shadow: "drop-shadow(0 0 8px rgba(255,102,120,0.4))", text: "text-ft-red" }
          : { stroke: "var(--green)", shadow: "drop-shadow(0 0 8px rgba(74,217,164,0.4))", text: "text-ft-green" };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="rounded-ft-lg border border-ft-line bg-ft-surface shadow-ft-card p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-ft flex flex-col items-center justify-center text-center h-full">
      <div className="relative mb-4">
        <svg className="h-24 w-24 -rotate-90 transform" viewBox="0 0 80 80" role="img" aria-label={`${label}: ${pct}%`}>
          <circle
            stroke="var(--surface-2)"
            strokeWidth="6"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
          />
          <circle
            stroke={config.stroke}
            strokeWidth="6"
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: mounted ? offset : circumference,
              filter: config.shadow,
              transition: "stroke-dashoffset 1s ease-out",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-display text-xl font-bold tracking-tight ${config.text}`}>
            {mounted ? pct : 0}%
          </span>
        </div>
      </div>

      <div className="text-[11px] font-semibold text-ft-muted uppercase tracking-wider font-mono mb-1">{label}</div>
      {sublabel && <div className="text-xs text-ft-muted font-medium">{sublabel}</div>}
    </div>
  );
}
