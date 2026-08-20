import React from 'react';
import ProgressRing from './ProgressRing';
import { IconWorkout } from './Icons';

export default function WorkoutPerformanceOverview({ sessions = 0, calories = 0, activeCalorieTarget = null, isRestDay = false, goal = 5 }) {

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="group relative overflow-hidden rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-ft-glow-ember">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ft-ember/10 rounded-full blur-3xl -z-10 group-hover:bg-ft-ember/20 transition-colors duration-500" />
                <div className="flex items-start justify-between">
                    <div>
                       <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">Workout Sessions</div>
                       <div className="flex items-baseline gap-2">
                           <span className="text-4xl font-display font-bold text-ft-text tracking-tight">{sessions}</span>
                           <span className="text-sm font-semibold text-ft-ember">this week</span>
                       </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-ft-ember/10 border border-ft-ember/20 flex items-center justify-center text-ft-ember">
                        <IconWorkout />
                    </div>
                </div>
            </div>

            <div className="group relative overflow-hidden rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-ft-glow-gold">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ft-gold/10 rounded-full blur-3xl -z-10 group-hover:bg-ft-gold/20 transition-colors duration-500" />
                <div className="flex items-start justify-between">
                    <div>
                       <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">Active Calories Today</div>
                       <div className="flex items-baseline gap-2">
                           <span className="text-4xl font-display font-bold text-ft-text tracking-tight">{isRestDay ? "😴" : calories}</span>
                           {!isRestDay && <span className="text-sm font-semibold text-ft-gold">kcal</span>}
                       </div>
                       <div className="mt-1 text-xs font-medium text-ft-muted">
                           {isRestDay ? "Rest Day · No active calorie target" : `of ~${activeCalorieTarget || 0} kcal target`}
                       </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-ft-gold/10 border border-ft-gold/20 flex items-center justify-center text-ft-gold">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    </div>
                </div>
            </div>

            <div className="h-full">
                <ProgressRing
                   value={Math.round((sessions / goal) * 100) || 0}
                   label="Weekly Goal Progress"
                   sublabel={`${sessions} / ${goal} workouts`}
                   tone="emerald"
                />
            </div>
        </div>
    );
}
