import React from 'react';
import { IconFood } from './Icons';

export default function SmartFoodSearch({ query, setQuery, suggestions, onSelect, onClear }) {
  return (
    <div className="relative z-30">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className="w-5 h-5 text-slate-500 group-focus-within:text-neon-blue transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (onClear) onClear();
          }}
          className="w-full bg-slate-900/60 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 text-white placeholder-slate-500 outline-none focus:border-neon-blue/50 focus:ring-1 focus:ring-neon-blue/50 transition-all shadow-soft backdrop-blur-sm"
          placeholder="Search foods (chicken, rice, banana…)"
        />
      </div>

      {suggestions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900/95 border border-slate-700/50 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md origin-top animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1">
            {suggestions.map((food) => (
              <button
                key={food._id}
                onClick={() => onSelect(food)}
                className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-colors flex items-center gap-4 group/item"
              >
                <div className="h-10 w-10 shrink-0 grid place-items-center rounded-xl bg-neon-blue/10 text-neon-blue border border-neon-blue/20 group-hover/item:scale-110 transition-transform">
                  <IconFood />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-white truncate">{food.foodName}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{food.caloriesPer100g} kcal / 100g</div>
                </div>
                <div className="text-[10px] text-right font-medium text-slate-500">
                  <div className="flex gap-2">
                    <span className="text-neon-purple/80">P {food.protein}g</span>
                    <span className="text-neon-orange/80">C {food.carbs}g</span>
                    <span className="text-neon-green/80">F {food.fat}g</span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
