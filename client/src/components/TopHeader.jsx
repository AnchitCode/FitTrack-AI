import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getUser } from "../services/api";
import { IconFood, IconWeight, IconWorkout, IconPlus, IconChevron } from "./Icons";

function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  const a = parts[0][0] || "U";
  const b = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (a + b).toUpperCase();
}

const QUICK_ACTIONS = [
  { to: "/food", label: "Log Food", Icon: IconFood },
  { to: "/weight", label: "Update Weight", Icon: IconWeight },
  { to: "/activity", label: "Log Workout", Icon: IconWorkout },
];

function QuickAddDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  function handleKeyDown(e) {
    if (e.key === "Escape") setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        onKeyDown={handleKeyDown}
        className="flex items-center gap-1.5 rounded-ft-sm px-3 py-2 text-xs font-semibold text-ft-text transition-all hover:bg-ft-surface-2 border border-ft-line"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Quick add actions"
      >
        <IconPlus className="w-3.5 h-3.5 text-ft-ember" />
        <span className="hidden sm:inline">Quick Add</span>
        <IconChevron className={`w-3 h-3 text-ft-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-48 rounded-ft border border-ft-line bg-ft-surface shadow-ft-lg py-1 z-50"
          role="menu"
          aria-label="Quick add options"
          onKeyDown={handleKeyDown}
        >
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.to}
              role="menuitem"
              className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-ft-muted hover:text-ft-text hover:bg-ft-surface-2 transition-colors"
              onClick={() => {
                navigate(action.to);
                setOpen(false);
              }}
            >
              <action.Icon className="w-4 h-4 text-ft-faint" />
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TopHeader() {
  const user = getUser();

  return (
    <header className="flex items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:py-4 border-b border-ft-line bg-ft-bg/80 backdrop-blur-md sticky top-0 z-30">
      {/* Left: spacer or mobile branding (sidebar handles branding on desktop) */}
      <div className="lg:hidden flex items-center gap-2">
        <Link to="/dashboard" className="font-display text-base font-bold text-ft-text tracking-tight">
          FitTrack AI
        </Link>
      </div>
      <div className="hidden lg:block" />

      {/* Right side controls */}
      <div className="flex items-center gap-3">
        <QuickAddDropdown />

        <div className="h-6 w-px bg-ft-line hidden sm:block" />

        <Link
          to="/profile"
          className="group flex items-center gap-2.5 rounded-full border border-ft-line bg-ft-surface pl-1 pr-3 py-1 hover:bg-ft-surface-2 transition-colors"
        >
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-ft-bg flex-shrink-0"
               style={{ background: "var(--gradient)" }}>
            {initials(user?.name)}
          </div>
          <span className="hidden sm:inline text-sm font-medium text-ft-text group-hover:text-ft-ember transition-colors truncate max-w-[100px]">
            {user?.name || "User"}
          </span>
        </Link>
      </div>
    </header>
  );
}
