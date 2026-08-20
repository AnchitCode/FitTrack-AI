import React, { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { api } from "../services/api";
import {
  IconDashboard, IconFood, IconProfile, IconVision,
  IconWeight, IconWorkout, IconCalendar, IconInsights,
} from "./Icons";

const nav = [
  { to: "/dashboard", label: "Dashboard", Icon: IconDashboard },
  { to: "/my-plan", label: "My Plan", Icon: IconCalendar },
  { to: "/vision", label: "AI Trainer", Icon: IconVision },
  { to: "/activity", label: "Workout Log", Icon: IconWorkout },
  { to: "/food", label: "Food Tracker", Icon: IconFood },
  { to: "/weight", label: "Weight Progress", Icon: IconWeight },
  { to: "/insights", label: "Insights", Icon: IconInsights },
  { to: "/review", label: "Weekly Review", Icon: IconCalendar },
  { to: "/fitness-profile", label: "Fitness Profile", Icon: IconProfile },
  { to: "/profile", label: "Account", Icon: IconProfile },
];

export default function Sidebar() {
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    let mounted = true;
    async function loadStreak() {
      try {
        const { data } = await api.get("/auth/me");
        if (mounted) setStreak(data.stats?.workoutStreak ?? 0);
      } catch (_) {
        if (mounted) setStreak(0);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadStreak();
    return () => { mounted = false; };
  }, []);

  // Close mobile nav on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const sidebarContent = (
    <>
      {/* Logo + collapse toggle */}
      <div className="flex items-center justify-between px-4 pt-5 pb-5">
        <Link to="/dashboard" className="flex items-center gap-2.5 group min-w-0">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
               style={{ background: "var(--gradient)" }}>
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          {!collapsed && (
            <span className="font-display text-base font-bold text-ft-text tracking-tight truncate group-hover:text-ft-ember transition-colors">
              FitTrack AI
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex w-7 h-7 items-center justify-center rounded-lg text-ft-faint hover:text-ft-text hover:bg-ft-surface-2 transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <svg className={`w-4 h-4 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto" aria-label="Main navigation">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              [
                "group relative flex items-center gap-3 rounded-ft-sm px-3 py-2.5 text-[13.5px] font-medium transition-all duration-150",
                isActive
                  ? "nav-active text-ft-text"
                  : "text-ft-muted hover:text-ft-text hover:bg-ft-surface-2/60 border border-transparent",
                collapsed ? "justify-center px-2.5" : "",
              ].join(" ")
            }
          >
            {({ isActive }) => (
              <>
                {/* Small orange left indicator for active */}
                {isActive && (
                  <div
                    className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full"
                    style={{ background: "var(--ember)" }}
                    aria-hidden="true"
                  />
                )}
                <item.Icon
                  className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                    isActive ? "text-ft-ember" : "text-ft-faint group-hover:text-ft-muted"
                  }`}
                />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom streak section — uses real data from /auth/me */}
      {streak > 0 && (
        <div className="px-3 pb-4 mt-auto">
          <div className="rounded-ft-sm bg-ft-surface-2 border border-ft-line p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-ft-ember/12 flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-ft-ember" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </svg>
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-ft-faint uppercase tracking-wider font-mono">
                    Workout Streak
                  </div>
                  <div className="font-display text-sm font-bold text-ft-text">
                    {loading ? "…" : `${streak} ${streak === 1 ? "day" : "days"}`}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed bottom-4 left-4 z-50 lg:hidden w-12 h-12 rounded-full flex items-center justify-center shadow-ft-lg"
        style={{ background: "var(--gradient)" }}
        aria-label="Open navigation"
      >
        <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          "bg-ft-bg-soft border-r border-ft-line flex flex-col flex-shrink-0 transition-all duration-200",
          // Mobile: slide-in drawer
          "fixed inset-y-0 left-0 z-50 lg:relative lg:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          collapsed ? "w-[68px]" : "w-[240px]",
        ].join(" ")}
        aria-label="Sidebar navigation"
      >
        {sidebarContent}
      </aside>
    </>
  );
}
