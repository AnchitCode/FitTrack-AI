import React from 'react';
import { IconWorkout, IconVision } from './Icons';

export default function WorkoutTimeline({ logs }) {

  if (logs.length === 0) {
      return (
        <div className="glass-strong rounded-3xl p-8 text-center border-dashed border-2 border-slate-700/50 mt-6">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-500">
            <IconWorkout />
          </div>
          <div className="text-lg font-bold text-white mb-1">No workouts yet today</div>
          <div className="text-sm text-slate-400">Log a session to fuel your streak.</div>
        </div>
      );
  }

  return (
    <div className="space-y-4 mt-6">
        {logs.map(log => {
             // Derive color accents by text matching (simplified mapping for visual pop)
             const name = (log.activityType || '').toLowerCase();
             const isAI = log.source === 'ai-vision';

             let colorTheme = 'border-neon-blue group-hover:shadow-[0_0_15px_rgba(79,209,255,0.3)] bg-neon-blue/5';
             let iconColor = 'text-neon-blue bg-neon-blue/10';

             if (isAI) {
                 colorTheme = 'border-neon-purple group-hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] bg-neon-purple/5';
                 iconColor = 'text-neon-purple bg-neon-purple/10';
             } else if (name.includes('run') || name.includes('walk') || name.includes('cardio') || name.includes('cycle')) {
                 colorTheme = 'border-neon-orange group-hover:shadow-[0_0_15px_rgba(249,115,22,0.3)] bg-neon-orange/5';
                 iconColor = 'text-neon-orange bg-neon-orange/10';
             } else if (name.includes('yoga') || name.includes('stretch') || name.includes('mobil')) {
                 colorTheme = 'border-neon-purple group-hover:shadow-[0_0_15px_rgba(168,85,247,0.3)] bg-neon-purple/5';
                 iconColor = 'text-neon-purple bg-neon-purple/10';
             }

             return (
                <div key={log._id} className={`group relative rounded-2xl p-4 transition-all duration-300 border border-slate-700/50 ${colorTheme}`}>
                    <div className="flex justify-between items-center gap-4 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColor}`}>
                                {isAI ? <IconVision /> : <IconWorkout />}
                            </div>
                            <div>
                                <div className="font-bold text-white text-lg tracking-tight leading-tight flex items-center gap-2">
                                    {log.activityType}
                                    {isAI && (
                                        <span className="rounded-full bg-gradient-to-r from-neon-blue to-neon-purple px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                                            AI
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs font-semibold text-slate-400 mt-1 flex gap-2 items-center">
                                    {isAI && log.reps != null && (
                                        <>
                                            <span>{log.reps} reps</span>
                                            <span className="w-1 h-1 rounded-full bg-slate-500" />
                                        </>
                                    )}
                                    <span>{log.duration} min duration</span>
                                    <span className="w-1 h-1 rounded-full bg-slate-500" />
                                    <span>{new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                {isAI && log.formAccuracy != null && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="h-1.5 w-24 rounded-full bg-white/10 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-neon-blue transition-all duration-500"
                                                style={{ width: `${Math.min(log.formAccuracy, 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] font-semibold text-slate-400">{log.formAccuracy}% form</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="text-right flex flex-col items-end">
                            <div className="text-2xl font-extrabold text-white">{log.caloriesBurned}</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">kcal burned</div>
                        </div>
                    </div>
                </div>
             );
        })}
    </div>
  );
}
