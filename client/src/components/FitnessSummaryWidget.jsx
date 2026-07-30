import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Zap, Flame, Trophy, TrendingDown } from "lucide-react";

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
        <div className="relative rounded-[24px] border border-white/5 bg-[#1B1918] p-8 shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden group">
            {/* Top Ambient Glow Pattern */}
            <div 
                className="absolute top-0 left-0 right-0 h-40 pointer-events-none opacity-40 group-hover:opacity-60 transition-opacity duration-500 mix-blend-screen"
                style={{
                    backgroundImage: 'radial-gradient(circle at center top, rgba(255,138,42,0.15) 0%, transparent 70%), radial-gradient(rgba(255,138,42,0.1) 1px, transparent 1px)',
                    backgroundSize: '100% 100%, 8px 8px',
                    backgroundPosition: '0 0, center top'
                }}
            />

            <div className="relative z-10 flex items-center mb-8">
                <div className="w-[42px] h-[42px] shrink-0 rounded-full flex items-center justify-center bg-[#151312] border border-[#FF8A2A]/30 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)] mr-4">
                    <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,138,42,0.15)_0%,transparent_70%)]" />
                    <Zap className="w-4 h-4 text-[#FF8A2A] relative z-10" strokeWidth={2.5} />
                </div>
                <div>
                   <h3 className="text-[20px] font-display font-bold text-white tracking-tight mb-0.5">Fitness Summary</h3>
                   <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#FF8A2A]">Your Progression</div>
                </div>
            </div>

            {error && (
                <div className="relative z-10 mb-6 rounded-[12px] bg-red-500/10 border border-red-500/20 px-4 py-3 text-[13px] text-red-400">
                    {error}
                </div>
            )}

            <div className="relative z-10 space-y-3.5">
                <div className="flex items-center justify-between px-4 py-3.5 rounded-[16px] bg-[#151312]/50 border border-white/5 hover:bg-[#151312] hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                        <Flame className="w-4 h-4 text-[#FF8A2A]" strokeWidth={2} />
                        <span className="text-[14px] font-medium text-[#A39D99]">Workout Streak</span>
                    </div>
                    <div className="text-[15px] font-semibold text-[#FF8A2A]">
                        {loading ? "…" : workoutStreak}
                        <span className="text-[12px] opacity-70 ml-1"> {workoutStreak === 1 ? "day" : "days"}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between px-4 py-3.5 rounded-[16px] bg-[#151312]/50 border border-white/5 hover:bg-[#151312] hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                        <Trophy className="w-4 h-4 text-[#FF8A2A]" strokeWidth={2} />
                        <span className="text-[14px] font-medium text-[#A39D99]">Sessions Logged</span>
                    </div>
                    <div className="text-[15px] font-semibold text-[#FF8A2A]">
                        {loading ? "…" : totalSessions}
                        <span className="text-[12px] opacity-70 ml-1"> {totalSessions === 1 ? "session" : "sessions"}</span>
                    </div>
                </div>

                <div className="flex items-center justify-between px-4 py-3.5 rounded-[16px] bg-[#151312]/50 border border-white/5 hover:bg-[#151312] hover:border-white/10 transition-colors">
                    <div className="flex items-center gap-3">
                        <TrendingDown className="w-4 h-4 text-[#A39D99]" strokeWidth={2} />
                        <span className="text-[14px] font-medium text-[#A39D99]">Weight Progress</span>
                    </div>
                    <div className={`text-[15px] font-semibold ${weightProgress < 0 ? 'text-green-500' : weightProgress > 0 ? 'text-red-400' : 'text-[#A39D99]'}`}>
                        {loading ? "…" : weightProgress === 0 ? "—" : `${weightProgress > 0 ? "+" : ""}${weightProgress}`}
                        {!loading && weightProgress !== 0 && <span className="text-[12px] opacity-60 ml-1"> kg (30d)</span>}
                    </div>
                </div>
            </div>
        </div>
    );
}
