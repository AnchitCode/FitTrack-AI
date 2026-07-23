import React from 'react';

export default function NutritionCalculatorCard({ food, grams, setGrams, onAdd, saving }) {
  if (!food) return null;

  const g = Number(grams) || 0;
  const factor = g / 100;

  const cals = Math.round((food.caloriesPer100g || 0) * factor);
  const p = Number(((food.protein || 0) * factor).toFixed(1));
  const c = Number(((food.carbs || 0) * factor).toFixed(1));
  const f = Number(((food.fat || 0) * factor).toFixed(1));

  return (
    <div className="mt-6 glass-strong rounded-3xl p-6 relative overflow-hidden group animate-in slide-in-from-bottom-4 duration-500 z-10">
      <div className="absolute top-0 right-0 w-64 h-64 bg-neon-blue/5 rounded-full blur-3xl -z-10 group-hover:bg-neon-blue/10 transition-colors duration-500" />

      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Selected Food</div>
          <div className="text-2xl font-extrabold text-white tracking-tight">{food.foodName}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-3">Portion Control (g)</label>
          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-700/50 p-2 rounded-2xl w-full">
            <button
              type="button"
              onClick={() => setGrams(String(Math.max(1, g - 10)))}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors font-bold text-lg"
            >
              -
            </button>
            <input
              type="number"
              value={grams}
              onChange={(e) => setGrams(e.target.value)}
              className="flex-1 bg-transparent text-center text-xl font-bold text-white outline-none w-16"
            />
            <button
              type="button"
              onClick={() => setGrams(String(g + 10))}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 hover:bg-white/10 text-white flex items-center justify-center transition-colors font-bold text-lg"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-extrabold text-white tracking-tight">{cals}</span>
            <span className="text-sm font-bold text-slate-400">kcal</span>
          </div>
          <div className="flex gap-4">
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Protein</span>
              <span className="text-sm font-bold text-neon-purple">{p}g</span>
              <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-neon-purple rounded-full" style={{ width: `${Math.min(100, (p/50)*100)}%` }}/>
              </div>
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Carbs</span>
              <span className="text-sm font-bold text-neon-orange">{c}g</span>
              <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-neon-orange rounded-full" style={{ width: `${Math.min(100, (c/100)*100)}%` }}/>
              </div>
            </div>
            <div className="flex flex-col gap-1 flex-1">
              <span className="text-[10px] uppercase font-bold text-slate-500">Fat</span>
              <span className="text-sm font-bold text-neon-green">{f}g</span>
              <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-neon-green rounded-full" style={{ width: `${Math.min(100, (f/30)*100)}%` }}/>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button
        onClick={onAdd}
        disabled={saving || !food || g <= 0}
        type="button"
        className="mt-6 w-full rounded-2xl bg-gradient-to-r from-neon-green to-neon-blue p-[1px] group/btn transition-all hover:shadow-glowBlue disabled:opacity-50 disabled:pointer-events-none hover:-translate-y-0.5"
      >
        <div className="bg-slate-900 rounded-[15px] px-4 py-4 transition-colors group-hover/btn:bg-transparent text-center">
          <span className="font-bold text-white group-hover/btn:text-slate-950 transition-colors block">
            {saving ? "Logging..." : "Add to Today's Meals"}
          </span>
        </div>
      </button>
    </div>
  );
}
