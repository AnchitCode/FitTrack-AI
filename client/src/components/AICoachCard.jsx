import React from 'react';

export default function AICoachCard() {
    return (
        <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 mt-4 border border-slate-700 flex flex-col md:flex-row items-start md:items-center gap-6 group hover:border-slate-500 transition-colors">

            <div className="w-16 h-16 shrink-0 rounded-full bg-gradient-to-br from-neon-blue to-neon-purple p-1 group-hover:shadow-glowPurple transition-all duration-500">
                <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                    <span className="text-2xl">🤖</span>
                </div>
            </div>

            <div className="flex-1">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">AI Coach Recommendation</div>
                <div className="text-lg font-bold text-white leading-relaxed">
                    Based on your recent activity, try completing at least 3 workouts this week and increasing your protein intake. Consistency in both macros and exertion drops rest variance by 12%.
                </div>
            </div>

            <button className="shrink-0 px-6 py-3 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-200 transition-colors">
                Apply Plan
            </button>
        </div>
    );
}
