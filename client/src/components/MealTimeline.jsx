import React from 'react';
import { IconFood } from './Icons';

export default function MealTimeline({ logs }) {
  const grouped = { Breakfast: [], Lunch: [], Dinner: [], Snacks: [] };

  logs.forEach(log => {
      const hour = new Date(log.date).getHours();
      if (hour >= 5 && hour < 11) grouped.Breakfast.push(log);
      else if (hour >= 11 && hour < 15) grouped.Lunch.push(log);
      else if (hour >= 15 && hour < 22) grouped.Dinner.push(log);
      else grouped.Snacks.push(log);
  });

  const sections = Object.keys(grouped).filter(k => grouped[k].length > 0);

  if (logs.length === 0) {
      return (
        <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-8 text-center border-dashed border-2 border-ft-line/50 mt-6">
          <div className="w-16 h-16 bg-ft-surface-2 rounded-full flex items-center justify-center mx-auto mb-4 text-ft-faint">
            <IconFood />
          </div>
          <div className="text-lg font-bold text-ft-text mb-1">No meals logged yet</div>
          <div className="text-sm text-ft-muted">Search and track your food above.</div>
        </div>
      );
  }

  return (
    <div className="space-y-8 relative ml-4 mt-8">
      <div className="absolute left-[19px] top-4 bottom-4 w-px bg-ft-surface-2 -z-10" />

      {sections.map(section => (
          <div key={section} className="relative">
              <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-ft-surface border border-ft-line flex items-center justify-center z-10 shadow-ft">
                      <div className="w-3 h-3 rounded-full bg-ft-ember" />
                  </div>
                  <div className="text-lg font-bold text-ft-text tracking-tight">{section}</div>
              </div>

              <div className="pl-14 space-y-3">
                  {grouped[section].map(log => (
                      <div key={log._id} className="group relative bg-ft-surface/60 border border-ft-line rounded-2xl p-4 hover:border-ft-line transition-all hover:shadow-ft">
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-ft-ember rounded-l-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="flex justify-between items-start gap-4">
                              <div>
                                  <div className="font-bold text-ft-text mb-0.5">{log.foodName}</div>
                                  <div className="text-xs font-medium text-ft-muted mb-3">{log.quantity}g logged at {new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>

                                  {log.macros && (
                                     <div className="flex gap-3">
                                         <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-3 bg-ft-ember rounded-full" />
                                            <span className="text-[10px] font-bold text-ft-muted">{log.macros.protein}g P</span>
                                         </div>
                                         <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-3 bg-ft-gold rounded-full" />
                                            <span className="text-[10px] font-bold text-ft-muted">{log.macros.carbs}g C</span>
                                         </div>
                                         <div className="flex items-center gap-1.5">
                                            <div className="w-1.5 h-3 bg-ft-green rounded-full" />
                                            <span className="text-[10px] font-bold text-ft-muted">{log.macros.fat}g F</span>
                                         </div>
                                     </div>
                                  )}
                              </div>
                              <div className="text-right flex flex-col items-end">
                                  <div className="text-lg font-extrabold text-ft-ember">{log.calories}</div>
                                  <div className="text-[10px] font-bold uppercase tracking-wider text-ft-faint">kcal</div>
                              </div>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      ))}
    </div>
  );
}
