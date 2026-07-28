import React from 'react';

export default function GoalProgressCard({ currentWeight, goalWeight, startWeight }) {
    const cW = Number(currentWeight) || 0;
    const gW = Number(goalWeight) || 0;
    const sW = Number(startWeight) || Math.max(cW, gW) + 5; // fallback starting weight

    let pct = 0;

    // Weight Loss calculation
    if (gW > 0 && cW > 0 && sW > gW) {
        const totalToLose = sW - gW;
        const lost = sW - cW;
        pct = Math.max(0, Math.min(100, Math.round((lost / totalToLose) * 100)));
    }
    // Weight Gain calculation
    else if (gW > 0 && cW > 0 && gW > sW) {
        const totalToGain = gW - sW;
        const gained = cW - sW;
        pct = Math.max(0, Math.min(100, Math.round((gained / totalToGain) * 100)));
    }

    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (pct / 100) * circumference;

    return (
        <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 mt-6">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-6">Weight Goal Progress</div>

            <div className="flex items-center justify-center gap-8">
                <div className="relative h-32 w-32 shrink-0">
                    <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                        <circle
                            className="stroke-slate-800"
                            strokeWidth="8"
                            fill="transparent"
                            r="40"
                            cx="50"
                            cy="50"
                        />
                        <circle
                            className="stroke-ft-green drop-shadow-[0_0_12px_rgba(56,224,163,0.6)] transition-all duration-1000 ease-out"
                            strokeWidth="8"
                            strokeLinecap="round"
                            fill="transparent"
                            r="40"
                            cx="50"
                            cy="50"
                            style={{
                                strokeDasharray: circumference,
                                strokeDashoffset: gW > 0 ? offset : circumference
                            }}
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-display font-bold text-ft-text">{gW > 0 ? pct : 0}%</span>
                    </div>
                </div>

                <div className="flex flex-col gap-4">
                    <div>
                        <div className="text-[10px] uppercase font-bold text-ft-faint mb-0.5">Current</div>
                        <div className="text-xl font-bold text-ft-text">{cW > 0 ? `${cW} kg` : '—'}</div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase font-bold text-ft-faint mb-0.5">Goal</div>
                        {gW > 0 ? (
                          <div className="text-xl font-bold text-ft-green">{gW} kg</div>
                        ) : (
                          <a href="/fitness-profile" className="inline-flex items-center gap-1 text-sm font-semibold text-ft-ember hover:text-ft-ember/80 transition-colors">
                            Set target
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                          </a>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
