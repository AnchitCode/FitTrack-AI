import React from 'react';
import { IconWorkout, IconVision } from './Icons';

export default function WorkoutTimeline({ logs }) {

  if (logs.length === 0) {
      return (
        <div className="relative rounded-[24px] overflow-hidden border border-ft-line bg-ft-surface min-h-[280px] flex flex-col items-center justify-center p-8 mt-6 text-center shadow-ft-card group">
          
          {/* Background Visual */}
          <div className="absolute inset-0 z-0">
            <img 
              src="/assets/runner-mountain-sunset.png" 
              alt="Runner in the mountains at sunset" 
              className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-1000"
              style={{ objectPosition: "center 60%", filter: "saturate(.95) contrast(1.1)" }} 
            />
            {/* Gradients for readability: Dark lower gradient and radial text protector */}
            <div className="absolute inset-0 bg-gradient-to-t from-ft-surface via-ft-surface/60 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-ft-surface/30 pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(26,26,26,0.6)_0%,transparent_60%)] pointer-events-none" />
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center mt-2">
            <div className="w-14 h-14 bg-ft-surface/80 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 text-ft-text border border-ft-line/50 shadow-lg shadow-black/20">
              <IconWorkout />
            </div>
            <div className="text-xl font-display font-bold text-ft-text mb-1 tracking-tight">No workouts yet today</div>
            <div className="text-sm text-ft-muted font-medium mb-6">Log a session to fuel your streak.</div>
            
            <button className="px-6 py-2.5 rounded-full bg-ft-text text-ft-bg text-xs font-bold tracking-wider uppercase hover:scale-105 transition-transform shadow-[0_0_20px_rgba(255,255,255,0.1)]">
              Log Your Workout
            </button>
          </div>
        </div>
      );
  }

  return (
    <div className="space-y-4 mt-6">
        {logs.map(log => {
             // Derive color accents by text matching (simplified mapping for visual pop)
             const name = (log.activityType || '').toLowerCase();
             const isAI = log.source === 'ai-vision';

             let colorTheme = 'border-ft-ember group-hover:shadow-[0_0_15px_rgba(255,106,57,0.3)] bg-ft-ember/5';
             let iconColor = 'text-ft-ember bg-ft-ember/10';

             if (isAI) {
                 colorTheme = 'border-ft-ember group-hover:shadow-[0_0_15px_rgba(245,166,35,0.3)] bg-ft-ember/5';
                 iconColor = 'text-ft-ember bg-ft-ember/10';
             } else if (name.includes('run') || name.includes('walk') || name.includes('cardio') || name.includes('cycle')) {
                 colorTheme = 'border-ft-gold group-hover:shadow-[0_0_15px_rgba(245,166,35,0.3)] bg-ft-gold/5';
                 iconColor = 'text-ft-gold bg-ft-gold/10';
             } else if (name.includes('yoga') || name.includes('stretch') || name.includes('mobil')) {
                 colorTheme = 'border-ft-ember group-hover:shadow-[0_0_15px_rgba(245,166,35,0.3)] bg-ft-ember/5';
                 iconColor = 'text-ft-ember bg-ft-ember/10';
             }

             return (
                <div key={log._id} className={`group relative rounded-2xl p-4 transition-all duration-300 border border-ft-line/50 ${colorTheme}`}>
                    <div className="flex justify-between items-center gap-4 relative z-10">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${iconColor}`}>
                                {isAI ? <IconVision /> : <IconWorkout />}
                            </div>
                            <div>
                                <div className="font-bold text-ft-text text-lg tracking-tight leading-tight flex items-center gap-2">
                                    {log.activityType}
                                    {isAI && (
                                        <span className="rounded-full bg-gradient-to-r from-ft-ember to-ft-ember px-2 py-0.5 text-[9px] font-bold uppercase text-ft-text">
                                            AI
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs font-semibold text-ft-muted mt-1 flex gap-2 items-center">
                                    {isAI && log.reps != null && (
                                        <>
                                            <span>{log.reps} reps</span>
                                            <span className="w-1 h-1 rounded-full bg-ft-muted" />
                                        </>
                                    )}
                                    <span>{log.duration} min duration</span>
                                    <span className="w-1 h-1 rounded-full bg-ft-muted" />
                                    <span>{new Date(log.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                {isAI && log.formAccuracy != null && (
                                    <div className="flex items-center gap-2 mt-2">
                                        <div className="h-1.5 w-24 rounded-full bg-ft-surface-2 overflow-hidden">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-ft-green500 to-ft-ember transition-all duration-500"
                                                style={{ width: `${Math.min(log.formAccuracy, 100)}%` }}
                                            />
                                        </div>
                                        <span className="text-[10px] font-semibold text-ft-muted">{log.formAccuracy}% form</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="text-right flex flex-col items-end">
                            <div className="text-2xl font-display font-bold text-ft-text">{log.caloriesBurned}</div>
                            <div className="text-[10px] font-bold uppercase tracking-wider text-ft-faint">kcal burned</div>
                        </div>
                    </div>
                </div>
             );
        })}
    </div>
  );
}
