import React from "react";
import { Link, useLocation } from "react-router-dom";
import { getUser } from "../services/api";

export default function Navbar() {
  const user = getUser();
  const location = useLocation();

  return (
    <header className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-4 shadow-soft sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center justify-between gap-4">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 font-bold text-slate-950">
            FT
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide text-slate-50">FitTrack AI</div>
            <div className="text-xs text-slate-400">Fitness dashboard & behavior insights</div>
          </div>
        </Link>
        <div className="hidden text-xs text-slate-500 sm:block">{location.pathname}</div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-xs text-slate-300">
          {user ? (
            <span>
              Signed in as <span className="font-semibold text-slate-100">{user.name}</span>
            </span>
          ) : (
            "Not signed in"
          )}
        </div>
        <Link
          to="/profile"
          className="rounded-xl border border-slate-800 bg-slate-950/40 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-900/60"
        >
          Profile
        </Link>
      </div>
    </header>
  );
}
