import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { api } from "../services/api";
import { IconDashboard, IconFood, IconProfile, IconVision, IconWeight, IconWorkout } from "./Icons";

const nav = [
  { to: "/dashboard", label: "Dashboard", Icon: IconDashboard },
  { to: "/review", label: "Weekly Review", Icon: IconDashboard },
  { to: "/food", label: "Food Tracker", Icon: IconFood },
  { to: "/activity", label: "Workout Log", Icon: IconWorkout },
  { to: "/plan", label: "My Plan", Icon: IconWorkout },
  { to: "/vision", label: "AI Trainer", Icon: IconVision },
  { to: "/weight", label: "Weight Progress", Icon: IconWeight },
  { to: "/insights", label: "Insights", Icon: IconDashboard },
  { to: "/onboarding", label: "Fitness Profile", Icon: IconProfile },
  { to: "/profile", label: "Account", Icon: IconProfile },
];

export default function Sidebar() {
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function loadStreak() {
      try {
        const { data } = await api.get("/auth/me");
        if (mounted) {
          setStreak(data.stats?.workoutStreak ?? 0);
        }
      } catch (err) {
        // Silently fail and default to 0
        if (mounted) {
          setStreak(0);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadStreak();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <aside className="gradient-border rounded-3xl bg-ink-900/60 p-5 shadow-soft backdrop-blur-md flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Navigation</div>
        <div className="rounded-full border border-neon-purple/30 bg-neon-purple/10 px-2.5 py-1 text-[10px] font-bold text-neon-purple shadow-glowPurple">
          PRO
        </div>
      </div>
      <nav className="mt-4 flex flex-col gap-3 flex-grow">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              [
                "group relative flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm transition-all overflow-hidden",
                isActive
                  ? "bg-slate-800/80 text-white shadow-soft font-semibold"
                  : "text-slate-400 hover:text-white hover:bg-white/5",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-neon-blue to-neon-purple shadow-glowBlue" />
                )}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-neon-blue/10 to-transparent opacity-50" />
                )}
                <item.Icon className={`relative z-10 w-5 h-5 transition-colors ${isActive ? 'text-neon-blue' : 'group-hover:text-neon-blue/80'}`} />
                <span className="relative z-10 tracking-wide">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <div className="relative overflow-hidden rounded-2xl border border-neon-orange/20 bg-gradient-to-br from-neon-orange/10 to-neon-pink/5 p-4 shadow-glowOrange">
          <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-neon-orange/20 blur-2xl" />
          <div className="relative z-10">
            <div className="text-xs font-bold uppercase tracking-widest text-neon-orange">Daily Motivation</div>
            <div className="mt-2 text-lg font-bold text-white">Stay Consistent</div>
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-300">
              Your streak: <span className="font-bold text-white">{loading ? "…" : `${streak} ${streak === 1 ? "day" : "days"}`}</span> <span className="text-lg">🔥</span>
            </div>
            <div className="mt-3 text-xs font-medium text-slate-400">Keep pushing! Every log matters.</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
