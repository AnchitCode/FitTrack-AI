import React from "react";

export default function DashboardCard({ title, value, subtitle, tone = "slate", icon, trend }) {
  const config =
    tone === "emerald"
      ? { ring: "ring-emerald-500/30", bg: "from-ft-green900/40 to-emerald-950/20", glow: "shadow-ft-glow-green", text: "text-ft-green", bgIcon: "bg-ft-green/10 text-ft-green" }
      : tone === "cyan"
        ? { ring: "ring-cyan-500/30", bg: "from-ft-surface/40 to-cyan-950/20", glow: "shadow-ft-glow-ember", text: "text-ft-ember", bgIcon: "bg-ft-ember/10 text-ft-ember" }
        : tone === "rose"
          ? { ring: "ring-rose-500/30", bg: "from-ft-red900/40 to-rose-950/20", glow: "shadow-ft-glow-gold", text: "text-ft-red", bgIcon: "bg-ft-red/10 text-ft-red" }
          : { ring: "ring-slate-700/50", bg: "from-slate-800/50 to-slate-900/50", glow: "shadow-ft", text: "text-ft-muted", bgIcon: "bg-ft-surface-2 text-ft-muted" };

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br p-5 shadow-ft ring-1 ring-inset ${config.ring} ${config.bg} transition-all duration-300 hover:-translate-y-1 hover:${config.glow}`}
    >
      <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-ft-surface-2/50 blur-3xl" />
      </div>

      <div className="relative flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint group-hover:text-ft-muted transition-colors">{title}</div>
          {icon ? (
            <div className={`grid h-10 w-10 place-items-center rounded-xl ${config.bgIcon} ring-1 ring-inset ring-white/10`}>
              {icon}
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex items-baseline gap-3">
            <div className="text-4xl font-display font-bold text-ft-text tracking-tight">{value ?? "—"}</div>
            {trend && (
              <div className={`text-sm font-semibold ${config.text}`}>
                {trend}
              </div>
            )}
          </div>
          {subtitle ? <div className="mt-1 text-sm font-medium text-ft-faint">{subtitle}</div> : null}
        </div>
      </div>
    </div>
  );
}
