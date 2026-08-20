import React from 'react';

export default function BodyProgressMetrics({ weight, previousWeight, goalWeight }) {
    const w = Number(weight) || 0;
    const pW = Number(previousWeight) || w;
    const gW = Number(goalWeight) || 0; // if 0, not explicitly set yet

    const delta = pW ? Number((w - pW).toFixed(2)) : 0;
    const isLoss = delta < 0;
    const isGain = delta > 0;

    // Formatting Delta
    let deltaText = `${Math.abs(delta)} kg`;
    let deltaSign = '';
    let deltaColor = 'text-ft-ember';
    let deltaColorBg = 'bg-ft-ember/10 border-ft-ember/20';

    if (isLoss) {
        deltaSign = '−';
        deltaColor = 'text-ft-green';
        deltaColorBg = 'bg-ft-green/10 border-ft-green/20';
    } else if (isGain) {
        deltaSign = '+';
        deltaColor = 'text-ft-gold';
        deltaColorBg = 'bg-ft-gold/10 border-ft-gold/20';
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="group relative overflow-hidden rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-ft-glow-ember">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ft-ember/10 rounded-full blur-3xl -z-10 group-hover:bg-ft-ember/20 transition-colors duration-500" />
                <div className="flex items-start justify-between">
                    <div>
                       <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">Current Weight</div>
                       <div className="flex items-baseline gap-2">
                           <span className="text-4xl font-display font-bold text-ft-text tracking-tight">{w > 0 ? w : '—'}</span>
                           {w > 0 && <span className="text-sm font-semibold text-ft-ember">kg</span>}
                       </div>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-ft-ember/10 border border-ft-ember/20 flex items-center justify-center text-ft-ember">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                </div>
            </div>

            <div className={`group relative overflow-hidden rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 ${isLoss ? 'hover:shadow-ft-glow-green' : isGain ? 'hover:shadow-ft-glow-gold' : 'hover:shadow-ft-glow-ember'}`}>
                <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl -z-10 transition-colors duration-500 ${isLoss ? 'bg-ft-green/10 group-hover:bg-ft-green/20' : isGain ? 'bg-ft-gold/10 group-hover:bg-ft-gold/20' : 'bg-ft-ember/10 group-hover:bg-ft-ember/20'}`} />
                <div className="flex items-start justify-between">
                    <div>
                       <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">30-Day Weight Change</div>
                       <div className="flex items-baseline gap-1">
                           {delta !== 0 && <span className={`text-2xl font-bold ${deltaColor} mr-1`}>{deltaSign}</span>}
                           <span className="text-4xl font-display font-bold text-ft-text tracking-tight">{delta !== 0 ? Math.abs(delta) : '0'}</span>
                           <span className={`text-sm font-semibold ${deltaColor} ml-1`}>kg</span>
                       </div>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${deltaColorBg} ${deltaColor}`}>
                        {isLoss ? (
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>
                        ) : isGain ? (
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                        ) : (
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" /></svg>
                        )}
                    </div>
                </div>
            </div>

            <div className="group relative overflow-hidden rounded-ft-lg border border-ft-line bg-ft-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-ft-glow-ember">
                <div className="absolute top-0 right-0 w-32 h-32 bg-ft-ember/10 rounded-full blur-3xl -z-10 group-hover:bg-ft-ember/20 transition-colors duration-500" />
                <div className="flex items-start justify-between h-full flex-col">
                    <div className="w-full flex justify-between items-start">
                       <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ft-faint mb-2">Goal Target</div>
                       <div className="w-12 h-12 rounded-2xl bg-ft-ember/10 border border-ft-ember/20 flex items-center justify-center text-ft-ember shrink-0">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>
                       </div>
                    </div>
                    {gW > 0 && w > 0 ? (
                        <div className="mt-auto pt-2">
                           <div className="flex items-baseline gap-2 mb-1">
                               <span className="text-2xl font-display font-bold text-ft-text tracking-tight">{w}</span>
                               <span className="text-sm font-semibold text-ft-faint">/ {gW} kg</span>
                           </div>
                           <div className="text-[10px] font-bold text-ft-ember uppercase tracking-wider">
                              {Math.abs(Number((w - gW).toFixed(1)))} kg to go
                           </div>
                        </div>
                    ) : (
                        <div className="mt-auto pt-2">
                           <a href="/fitness-profile" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ft-ember hover:text-ft-ember/80 transition-colors group">
                             Set target weight
                             <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
                           </a>
                        </div>
                    )}
                </div>
            </div>

        </div>
    );
}
