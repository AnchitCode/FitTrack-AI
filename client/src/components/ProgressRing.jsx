import React, { useEffect, useState } from "react";

export default function ProgressRing({ value = 0, label, sublabel, tone = "emerald" }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Small delay to trigger the CSS animation reliably
    setTimeout(() => setMounted(true), 100);
  }, []);

  const config =
    tone === "cyan"
      ? { stroke: "stroke-neon-blue", shadow: "drop-shadow-[0_0_8px_rgba(79,209,255,0.5)]", text: "text-neon-blue" }
      : tone === "rose"
        ? { stroke: "stroke-neon-pink", shadow: "drop-shadow-[0_0_8px_rgba(251,113,133,0.5)]", text: "text-neon-pink" }
        : tone === "purple"
          ? { stroke: "stroke-neon-purple", shadow: "drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]", text: "text-neon-purple" }
          : tone === "orange"
            ? { stroke: "stroke-neon-orange", shadow: "drop-shadow-[0_0_8px_rgba(249,115,22,0.5)]", text: "text-neon-orange" }
            : { stroke: "stroke-neon-green", shadow: "drop-shadow-[0_0_8px_rgba(34,197,94,0.5)]", text: "text-neon-green" };

  const radius = 32;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="group glass-strong rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft flex flex-col items-center justify-center text-center h-full relative overflow-hidden">
      <div className={`absolute inset-0 bg-gradient-to-t from-${tone}-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="relative mb-4">
        <svg className="h-24 w-24 -rotate-90 transform" viewBox="0 0 80 80">
          <circle
            className="stroke-slate-800"
            strokeWidth="6"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
          />
          <circle
            className={`${config.stroke} ${config.shadow} transition-all duration-1000 ease-out`}
            strokeWidth="6"
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx="40"
            cy="40"
            style={{
              strokeDasharray: circumference,
              strokeDashoffset: mounted ? offset : circumference,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-xl font-bold tracking-tight ${config.text}`}>
            {mounted ? pct : 0}%
          </span>
        </div>
      </div>

      <div className="relative z-10 text-sm font-bold text-white uppercase tracking-wider mb-1">{label}</div>
      {sublabel && <div className="relative z-10 text-xs text-slate-400 font-medium">{sublabel}</div>}
    </div>
  );
}
