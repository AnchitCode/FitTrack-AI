import React from "react";

export default function ChartContainer({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4 shadow-soft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-slate-100">{title}</div>
          {subtitle ? <div className="mt-0.5 text-xs text-slate-400">{subtitle}</div> : null}
        </div>
      </div>
      <div className="mt-4 h-64">{children}</div>
    </section>

  );
}
