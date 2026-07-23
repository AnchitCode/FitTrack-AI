import React from "react";
import { Link, useLocation } from "react-router-dom";
import { getUser } from "../services/api";

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  const a = parts[0][0] || "U";
  const b = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (a + b).toUpperCase();
}

export default function TopHeader() {
  const user = getUser();
  const location = useLocation();

  return (
    <header className="relative w-full overflow-hidden rounded-3xl border border-white/5 bg-hero-radial p-4 shadow-glowBlue sm:p-5 backdrop-blur-xl">
      <div className="absolute inset-0 opacity-50">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-neon-blue/15 blur-[80px]" />
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-neon-purple/15 blur-[80px]" />
      </div>

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link to="/dashboard" className="group flex items-center gap-4">
            <div className="relative grid h-12 w-12 place-items-center rounded-2xl bg-grad-blue-purple text-ink-950 shadow-soft transition-transform group-hover:scale-105">
              <span className="text-sm font-extrabold tracking-tight">FT</span>
              <div className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-2 ring-neon-blue/40 transition-opacity group-hover:opacity-100" />
            </div>
            <div>
              <div className="text-lg font-bold tracking-tight text-white transition-colors group-hover:text-neon-blue">FitTrack AI</div>
              <div className="text-[13px] font-medium text-slate-400">Premium intelligence</div>
            </div>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <Link
              to="/food"
              className="glass rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-200 transition-all hover:-translate-y-0.5 hover:bg-white/10 hover:shadow-glowPurple hover:text-white"
            >
              Log Food
            </Link>
            <Link
              to="/weight"
              className="glass rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-200 transition-all hover:-translate-y-0.5 hover:bg-white/10 hover:shadow-glowPurple hover:text-white"
            >
              Update Weight
            </Link>
          </div>

          <Link
            to="/activity"
            className="group relative overflow-hidden rounded-xl bg-neon-blue px-5 py-2.5 text-sm font-bold text-ink-950 shadow-glowBlue transition-all hover:-translate-y-0.5 hover:shadow-lg sm:ml-2"
          >
            <div className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
            <span className="relative">+ Log Workout</span>
          </Link>

          <div className="h-8 w-px bg-white/10 mx-1 hidden sm:block" />

          <Link
            to="/profile"
            className="group ml-0 flex items-center gap-3 rounded-full border border-white/10 bg-white/5 p-1 pr-4 transition-all hover:bg-white/10 hover:shadow-glowGreen sm:ml-2"
          >
            <div className="grid h-9 w-9 place-items-center rounded-full bg-grad-green-blue text-ink-950 shadow-soft">
              <span className="text-xs font-bold">{initials(user?.name)}</span>
            </div>
            <div className="hidden sm:block">
              <div className="text-sm font-semibold text-white group-hover:text-neon-green transition-colors">{user?.name || "User"}</div>
            </div>
            <div className="hidden sm:block ml-1">
              <svg className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
