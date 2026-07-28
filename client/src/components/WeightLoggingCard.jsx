import React from 'react';

export default function WeightLoggingCard({ weightInput, setWeightInput, previousWeight, onAdd, saving }) {
  const w = Number(weightInput) || 0;
  const pW = previousWeight ? Number(previousWeight) : null;

  let deltaText = "";
  let deltaStyle = "text-ft-faint bg-ft-surface-2/50";

  if (pW && w > 0) {
      const diff = Number((w - pW).toFixed(2));
      if (diff < 0) {
          deltaText = `↓ ${Math.abs(diff)} kg from last check-in`;
          deltaStyle = "text-ft-green bg-ft-green/10 border border-ft-green/20";
      } else if (diff > 0) {
          deltaText = `↑ ${diff} kg from last check-in`;
          deltaStyle = "text-ft-gold bg-ft-gold/10 border border-ft-gold/20";
      } else {
          deltaText = "No change from last check-in";
          deltaStyle = "text-ft-muted bg-ft-surface-2 border border-ft-line";
      }
  }

  return (
    <div className="mt-6 rounded-ft-lg border border-ft-line bg-ft-surface p-6 relative overflow-hidden group animate-in zoom-in-95 duration-500 z-10 border border-ft-ember/20">
      <div className="absolute top-0 right-0 w-64 h-64 bg-ft-ember/5 rounded-full blur-3xl -z-10 group-hover:bg-ft-ember/10 transition-colors duration-500" />

      <div className="mb-6">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-1">Log Today's Weight</div>
        <div className="text-xl font-display font-bold text-ft-text tracking-tight">Rapid Check-In</div>
      </div>

      <div className="mb-6">
          <div className="flex items-center gap-3 bg-ft-surface/50 border border-ft-line/50 p-3 rounded-2xl w-full">
            <button
              type="button"
              onClick={() => setWeightInput(String(Math.max(1, w - 0.5)))}
              className="w-12 h-12 shrink-0 rounded-xl bg-ft-surface-2/50 hover:bg-ft-surface-2 text-ft-text flex items-center justify-center transition-colors font-bold text-xl"
            >
              -
            </button>
            <div className="flex-1 flex flex-col items-center">
                <input
                  type="number"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  step="0.1"
                  className="bg-transparent text-center text-3xl font-display font-bold text-ft-text outline-none w-24 tracking-tight"
                />
                <span className="text-[10px] font-bold text-ft-ember uppercase">Kilograms</span>
            </div>
            <button
              type="button"
              onClick={() => setWeightInput(String(w + 0.5))}
              className="w-12 h-12 shrink-0 rounded-xl bg-ft-surface-2/50 hover:bg-ft-surface-2 text-ft-text flex items-center justify-center transition-colors font-bold text-xl"
            >
              +
            </button>
          </div>

          <div className="mt-4 flex justify-center">
             <div className={`text-xs font-bold px-3 py-1.5 rounded-full inline-flex items-center transition-colors duration-300 ${deltaStyle}`}>
                 {pW && w > 0 ? deltaText : "Enter weight to check delta"}
             </div>
          </div>
      </div>

      <button
        onClick={onAdd}
        disabled={saving || w <= 0}
        type="button"
        className="w-full rounded-2xl bg-gradient-to-r from-ft-ember to-ft-ember p-[1px] group/btn transition-all hover:shadow-ft-glow-ember disabled:opacity-50 disabled:pointer-events-none hover:-translate-y-0.5"
      >
        <div className="bg-ft-surface rounded-[15px] px-4 py-4 transition-colors group-hover/btn:bg-transparent text-center">
          <span className="font-bold text-ft-text transition-colors block tracking-wide">
            {saving ? "Saving Check-In..." : "Save Check-In"}
          </span>
        </div>
      </button>
    </div>
  );
}
