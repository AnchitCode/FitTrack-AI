import React, { useEffect, useState } from 'react';

export default function DailyCalorieProgress({ consumed, target }) {
    // No hardcoded default — target comes from NutritionTarget (Phase 3C)
    const hasTarget = target != null && target > 0;
    const pct = hasTarget ? Math.min(100, (consumed / target) * 100) : 0;
    const remaining = hasTarget ? Math.max(0, target - consumed) : null;

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    return (
        <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 mt-8">
            <div className="flex justify-between items-end mb-4">
                <div>
                   <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-1">Daily Calorie Intake</div>
                   <div className="text-2xl font-display font-bold text-ft-text tracking-tight">
                     {consumed} <span className="text-sm font-semibold text-ft-faint">
                       {hasTarget ? `/ ${target} kcal` : 'kcal consumed'}
                     </span>
                   </div>
                </div>
                <div className="text-right">
                    {hasTarget ? (
                      <div className="text-sm font-bold text-ft-ember">{remaining} kcal left</div>
                    ) : (
                      <div className="text-sm font-medium text-ft-faint">Target not set</div>
                    )}
                </div>
            </div>

            {hasTarget ? (
              <div className="h-3 w-full bg-ft-surface rounded-full overflow-hidden border border-ft-line ring-1 ring-inset ring-black/50 p-0.5">
                  <div
                      className="h-full rounded-full bg-gradient-to-r from-ft-ember500 to-ft-ember transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(255,106,57,0.5)] relative overflow-hidden"
                      style={{ width: mounted ? `${pct}%` : '0%' }}
                  >
                      <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.15)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.15)_50%,rgba(255,255,255,0.15)_75%,transparent_75%,transparent)] bg-[length:1rem_1rem] opacity-50" />
                  </div>
              </div>
            ) : (
              <div className="h-3 w-full bg-ft-surface/50 rounded-full border border-ft-line/50" />
            )}
        </div>
    );
}
