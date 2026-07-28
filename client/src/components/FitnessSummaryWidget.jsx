import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function FitnessSummaryWidget() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let mounted = true;

        async function loadStats() {
            try {
                const { data } = await api.get("/auth/me");
                if (mounted) {
                    setStats(data.stats);
                }
            } catch (err) {
                if (mounted) {
                    setError("Failed to load fitness summary");
                    console.error(err);
                }
            } finally {
                if (mounted) {
                    setLoading(false);
                }
            }
        }

        loadStats();
        return () => {
            mounted = false;
        };
    }, []);

    const workoutStreak = stats?.workoutStreak ?? 0;
    const totalSessions = stats?.totalSessions ?? 0;
    const weightProgress = stats?.weightProgress ?? 0;

    return (
        <div className="rounded-ft-lg border border-ft-line bg-ft-surface p-6 border border-ft-line bg-gradient-to-br from-slate-900 to-[#121a28]">
            <div className="flex items-center mb-6">
                <div className="w-10 h-10 rounded-xl bg-ft-gold/10 border border-ft-gold/20 flex items-center justify-center text-ft-gold mr-3">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div>
                   <h3 className="text-base font-bold text-ft-text tracking-tight">Fitness Summary</h3>
                   <div className="text-[10px] uppercase font-bold tracking-widest text-ft-muted">Your Progression</div>
                </div>
            </div>

            {error && (
                <div className="mb-4 rounded-xl bg-ft-red/10 border border-ft-red/20 px-3 py-2 text-xs text-ft-red">
                    {error}
                </div>
            )}

            <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-ft-surface-2/50 border border-ft-line/50 hover:bg-ft-surface-2 transition-colors">
                    <div className="flex items-center gap-3">
                        <span className="text-lg">🔥</span>
                        <span className="text-sm font-semibold text-ft-muted">Workout Streak</span>
                    </div>
                    <div className="text-sm font-bold text-ft-text">
                        {loading ? "…" : workoutStreak}
                        <span className="text-xs text-ft-faint"> {workoutStreak === 1 ? "day" : "days"}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-ft-surface-2/50 border border-ft-line/50 hover:bg-ft-surface-2 transition-colors">
                    <div className="flex items-center gap-3">
                        <span className="text-lg">🏋️</span>
                        <span className="text-sm font-semibold text-ft-muted">Sessions Logged</span>
                    </div>
                    <div className="text-sm font-bold text-ft-text">
                        {loading ? "…" : totalSessions}
                        <span className="text-xs text-ft-faint"> {totalSessions === 1 ? "session" : "sessions"}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-ft-surface-2/50 border border-ft-line/50 hover:bg-ft-surface-2 transition-colors">
                    <div className="flex items-center gap-3">
                        <span className="text-lg">📉</span>
                        <span className="text-sm font-semibold text-ft-muted">Weight Progress</span>
                    </div>
                    <div className={`text-sm font-bold ${weightProgress < 0 ? 'text-ft-green' : weightProgress > 0 ? 'text-ft-red' : 'text-ft-muted'}`}>
                        {loading ? "…" : weightProgress === 0 ? "—" : `${weightProgress > 0 ? "+" : ""}${weightProgress}`}
                        {!loading && weightProgress !== 0 && <span className="text-xs opacity-60"> kg (30d)</span>}
                    </div>
                </div>
            </div>
        </div>
    );
}
