import React from "react";
import { Link, useLocation } from "react-router-dom";
import { getUser } from "../services/api";

export default function Navbar() {
  const user = getUser();
  const location = useLocation();

  return (
    <header className="flex flex-col gap-4 rounded-2xl border border-ft-line bg-ft-surface/40 p-4 shadow-ft sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center justify-between gap-4">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-ft-green500 to-cyan-500 font-bold text-ft-bg">
            FT
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide text-ft-text">FitTrack AI</div>
            <div className="text-xs text-ft-muted">Fitness dashboard & behavior insights</div>
          </div>
        </Link>
        <div className="hidden text-xs text-ft-faint sm:block">{location.pathname}</div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <div className="rounded-xl border border-ft-line bg-ft-bg/40 px-3 py-2 text-xs text-ft-muted">
          {user ? (
            <span>
              Signed in as <span className="font-semibold text-ft-text">{user.name}</span>
            </span>
          ) : (
            "Not signed in"
          )}
        </div>
        <Link
          to="/profile"
          className="rounded-xl border border-ft-line bg-ft-bg/40 px-3 py-2 text-xs font-medium text-ft-text hover:bg-ft-surface/60"
        >
          Profile
        </Link>
      </div>
    </header>
  );
}
