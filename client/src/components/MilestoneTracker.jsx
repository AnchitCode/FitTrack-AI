import React from 'react';

export default function MilestoneTracker({ currentWeight, goalWeight, startWeight }) {
    const cW = Number(currentWeight) || 0;
    const gW = Number(goalWeight) || 0;
    const sW = Number(startWeight) || (cW > 0 ? cW + 4 : 0);

    if (cW === 0 || gW === 0) return null;

    const isLoss = sW > gW;

    // Generate linear milestones
    let milestones = [];
    if (isLoss) {
        // e.g., 75 -> 65. Milestones: 75, 72.5, 70, 67.5, 65
        const step = (sW - gW) / 4;
        milestones = [sW, sW - step, sW - (step*2), sW - (step*3), gW];
    } else {
        const step = (gW - sW) / 4;
        milestones = [sW, sW + step, sW + (step*2), sW + (step*3), gW];
    }

    return (
        <div className="glass-strong rounded-3xl p-6 mt-6">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-8">Milestone Map</div>

            <div className="relative flex justify-between items-center px-4">
                {/* Connecting Line */}
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded-full z-0" />
                <div
                    className="absolute left-6 top-1/2 -translate-y-1/2 h-1 bg-neon-blue rounded-full z-0 transition-all duration-1000 shadow-glowBlue"
                    style={{
                        // Simplified completion gauge for visual effect
                        width: isLoss
                            ? `${Math.min(100, Math.max(0, ((sW - cW) / (sW - gW)) * 100))}%`
                            : `${Math.min(100, Math.max(0, ((cW - sW) / (gW - sW)) * 100))}%`
                    }}
                />

                {milestones.map((m, idx) => {
                    const roundedM = Number(m.toFixed(1));
                    const isPassed = isLoss ? cW <= roundedM : cW >= roundedM;
                    const isGoal = idx === milestones.length - 1;

                    let dotClass = "w-4 h-4 rounded-full bg-slate-800 border-2 border-slate-600 z-10";
                    let textClass = "text-slate-500";

                    if (isPassed) {
                        dotClass = "w-6 h-6 rounded-full bg-neon-blue border-4 border-slate-900 z-10 shadow-glowBlue flex items-center justify-center";
                        textClass = "text-white font-bold";
                    }

                    return (
                        <div key={idx} className="relative flex flex-col items-center group">
                            <div className={dotClass}>
                                {isPassed && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                            <div className={`absolute top-8 whitespace-nowrap text-xs ${textClass}`}>
                                {roundedM} kg
                            </div>
                            {isGoal && (
                                <div className="absolute -top-6 text-[10px] font-bold uppercase tracking-wider text-neon-green">
                                    Goal
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Spacing for absolute text */}
            <div className="h-6" />
        </div>
    );
}
