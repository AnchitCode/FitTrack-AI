import React from 'react';

export default function InsightsHeroBanner({
    workoutDays = 0,
    calorieBalance = 0,
    weightTrendKg = null,
    loading = false
}) {
    // Format values safely
    const formatBalance = (val) => {
        if (val == null) return "—";
        return val > 0 ? `+${val}` : val.toString();
    };

    const formatTrend = (val) => {
        if (val == null || val === 0) return "Stable";
        return val > 0 ? `+${val} kg` : `${val} kg`;
    };

    return (
        <div className="relative overflow-hidden glass-strong rounded-3xl p-8 mb-8 border border-neon-blue/20">
            {/* Background effects */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-neon-blue/10 rounded-full blur-[100px] -z-10 translate-x-1/3 -translate-y-1/3" />
            <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-neon-purple/10 rounded-full blur-[80px] -z-10 -translate-x-1/2 translate-y-1/2" />

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 z-10 relative">
                <div className="max-w-xl">
                   <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-blue/10 border border-neon-blue/20 text-neon-blue text-xs font-bold uppercase tracking-widest mb-4">
                       <span className="w-2 h-2 rounded-full bg-neon-blue animate-pulse" />
                       Active Intelligence
                   </div>
                   <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-3">AI Coach Insights</h1>
                   <p className="text-slate-400 font-medium text-lg leading-relaxed">
                       Advanced behavioral analysis synthesized from your workout logs, nutrition tracking, and weigh-ins.
                   </p>
                </div>

                {/* Mini Stat Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full lg:w-auto">
                    <div className="glass-strong bg-slate-900/40 rounded-2xl p-4 border border-slate-700/50 flex flex-col items-center justify-center text-center">
                       <svg className="w-6 h-6 text-neon-blue mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                       <div className="text-xl font-bold text-white leading-tight">
                           {loading ? "…" : workoutDays} <span className="text-xs text-slate-500 font-medium ml-0.5">days</span>
                       </div>
                       <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Workouts</div>
                    </div>

                    <div className="glass-strong bg-slate-900/40 rounded-2xl p-4 border border-slate-700/50 flex flex-col items-center justify-center text-center">
                       <svg className="w-6 h-6 text-neon-orange mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /></svg>
                       <div className="text-xl font-bold text-white leading-tight">
                           {loading ? "…" : formatBalance(calorieBalance)} <span className="text-xs text-slate-500 font-medium ml-0.5">kcal</span>
                       </div>
                       <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Today's Cal Balance</div>
                    </div>

                    <div className="glass-strong bg-slate-900/40 rounded-2xl p-4 border border-slate-700/50 flex flex-col items-center justify-center text-center col-span-2 sm:col-span-1">
                       <svg className="w-6 h-6 text-neon-green mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                       <div className="text-xl font-bold text-white leading-tight">
                           {loading ? "…" : formatTrend(weightTrendKg)}
                       </div>
                       <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Monthly Trend</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
