import React, { useEffect, useState } from 'react';

export default function DailyCalorieProgress({ consumed, target }) {
    // No hardcoded default — target comes from NutritionTarget (Phase 3C)
    const hasTarget = target != null && target > 0;
    const pct = hasTarget ? Math.min(100, (consumed / target) * 100) : 0;
    const remaining = hasTarget ? Math.max(0, target - consumed) : null;

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    return (
        <div className="glass-strong rounded-3xl p-6 mt-8">
            <div className="flex justify-between items-end mb-4">
                <div>
                   <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Daily Calorie Intake</div>
                   <div className="text-2xl font-extrabold text-white tracking-tight">
                     {consumed} <span className="text-sm font-semibold text-slate-500">
                       {hasTarget ? `/ ${target} kcal` : 'kcal consumed'}
                     </span>
                   </div>
                </div>
                <div className="text-right">
                    {hasTarget ? (
                      <div className="text-sm font-bold text-neon-blue">{remaining} kcal left</div>
                    ) : (
                      <div className="text-sm font-medium text-slate-500">Target not set</div>
                    )}
                </div>
            </div>

            {hasTarget ? (
              <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800 ring-1 ring-inset ring-black/50 p-0.5">
                  <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(79,209,255,0.5)] relative overflow-hidden"
                      style={{ width: mounted ? `${pct}%` : '0%' }}
                  >
                      <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] opacity-50" />
                  </div>
              </div>
            ) : (
              <div className="h-3 w-full bg-slate-900/50 rounded-full border border-slate-800/50" />
            )}
        </div>
    );
}
