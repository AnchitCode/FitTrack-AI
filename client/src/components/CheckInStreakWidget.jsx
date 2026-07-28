import React from 'react';

export default function CheckInStreakWidget({ weeks = 0 }) {
    return (
        <div className="mt-6 rounded-3xl border border-ft-ember/30 bg-gradient-to-br from-ft-ember/10 to-slate-900 p-6 shadow-ft-glow-ember flex items-center gap-5">
            <div className="w-14 h-14 shrink-0 rounded-full bg-ft-surface border border-ft-ember/50 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full border-t-2 border-r-2 border-ft-ember animate-spin" style={{ animationDuration: '3s' }} />
                <span className="text-2xl">🔥</span>
            </div>
            <div>
                <div className="text-sm font-bold text-ft-text mb-0.5">Check-In Streak</div>
                <div className="text-ft-ember font-bold text-xs mb-1.5">{weeks} weeks consistent</div>
                <div className="text-[10px] font-medium text-ft-muted leading-tight">
                    Logging weekly improves tracking accuracy and AI insights.
                </div>
            </div>
        </div>
    );
}
