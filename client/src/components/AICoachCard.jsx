import React from 'react';

export default function AICoachCard() {
    return (
        <div className="relative overflow-hidden bg-ft-surface rounded-3xl p-8 mt-4 border border-ft-line flex flex-col md:flex-row items-start md:items-center gap-6 group hover:border-ft-line transition-colors">

            <div className="w-16 h-16 shrink-0 rounded-full bg-gradient-to-br from-ft-ember to-ft-ember p-1 group-hover:shadow-ft-glow-ember transition-all duration-500">
                <div className="w-full h-full bg-ft-surface rounded-full flex items-center justify-center">
                    <span className="text-2xl">🤖</span>
                </div>
            </div>

            <div className="flex-1">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">AI Coach Recommendation</div>
                <div className="text-lg font-bold text-ft-text leading-relaxed">
                    Based on your recent activity, try completing at least 3 workouts this week and increasing your protein intake. Consistency in both macros and exertion drops rest variance by 12%.
                </div>
            </div>

            <button className="shrink-0 px-6 py-3 rounded-xl bg-white text-ft-bg font-bold hover:bg-ft-text transition-colors">
                Apply Plan
            </button>
        </div>
    );
}
