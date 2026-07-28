import React from "react";

export default function ChartContainer({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-ft-line bg-ft-bg/40 p-4 shadow-ft">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-ft-text">{title}</div>
          {subtitle ? <div className="mt-0.5 text-xs text-ft-muted">{subtitle}</div> : null}
        </div>
      </div>
      <div className="mt-4 h-64">{children}</div>
    </section>

  );
}
