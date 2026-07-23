import React from "react";

export default function DashboardCard({ title, value, subtitle, tone = "slate", icon, trend }) {
  const config =
    tone === "emerald"
      ? { ring: "ring-emerald-500/30", bg: "from-emerald-900/40 to-emerald-950/20", glow: "shadow-glowGreen", text: "text-emerald-400", bgIcon: "bg-emerald-500/10 text-emerald-400" }
      : tone === "cyan"
        ? { ring: "ring-cyan-500/30", bg: "from-cyan-900/40 to-cyan-950/20", glow: "shadow-glowBlue", text: "text-cyan-400", bgIcon: "bg-cyan-500/10 text-cyan-400" }
        : tone === "rose"
          ? { ring: "ring-rose-500/30", bg: "from-rose-900/40 to-rose-950/20", glow: "shadow-glowOrange", text: "text-rose-400", bgIcon: "bg-rose-500/10 text-rose-400" }
          : { ring: "ring-slate-700/50", bg: "from-slate-800/50 to-slate-900/50", glow: "shadow-soft", text: "text-slate-300", bgIcon: "bg-slate-800 text-slate-300" };

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-soft ring-1 ring-inset ${config.ring} ${config.bg} transition-all duration-300 hover:-translate-y-1 hover:${config.glow}`}
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="relative flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 group-hover:text-slate-300 transition-colors">{title}</div>
          {icon ? (
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${config.bgIcon} ring-1 ring-inset ring-white/10`}>
              {icon}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex items-baseline gap-3">
            <div className="text-4xl font-extrabold text-white tracking-tight">{value ?? "—"}</div>
            {trend && (
              <div className={`text-sm font-semibold ${config.text}`}>
                {trend}
              </div>
            )}
          </div>
          {subtitle ? <div className="mt-1 text-sm font-medium text-slate-500">{subtitle}</div> : null}
        </div>
      </div>
    </div>
  );
}
