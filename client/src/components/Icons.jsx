import React from "react";

function IconBase({ children, className = "" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["h-5 w-5", className].join(" ")}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function IconDashboard(props) {
  return (
    <IconBase {...props}>
      <path d="M3 13h8V3H3v10Z" />
      <path d="M13 21h8V11h-8v10Z" />
      <path d="M13 3h8v6h-8V3Z" />
      <path d="M3 17h8v4H3v-4Z" />
    </IconBase>
  );
}

export function IconFood(props) {
  return (
    <IconBase {...props}>
      <path d="M4 3v8a3 3 0 0 0 6 0V3" />
      <path d="M10 3v8" />
      <path d="M14 3v8a3 3 0 0 0 6 0V3" />
      <path d="M7 21v-7" />
      <path d="M17 21v-7" />
    </IconBase>
  );
}

export function IconWorkout(props) {
  return (
    <IconBase {...props}>
      <path d="M4 10v4" />
      <path d="M20 10v4" />
      <path d="M7 9v6" />
      <path d="M17 9v6" />
      <path d="M4 12h3" />
      <path d="M17 12h3" />
      <path d="M7 12h10" />
    </IconBase>
  );
}

export function IconWeight(props) {
  return (
    <IconBase {...props}>
      <path d="M7 7a5 5 0 0 1 10 0" />
      <path d="M6 7h12" />
      <path d="M5 21h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z" />
      <path d="M12 11v3" />
    </IconBase>
  );
}

export function IconProfile(props) {
  return (
    <IconBase {...props}>
      <path d="M20 21a8 8 0 0 0-16 0" />
      <path d="M12 13a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
    </IconBase>
  );
}

export function IconVision(props) {
  return (
    <IconBase {...props}>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </IconBase>
  );
}

export function IconEmpty(props) {
  return (
    <IconBase {...props}>
      <path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7" />
      <path d="M21 7L12 13 3 7" />
      <path d="M3 7l9-4 9 4" />
    </IconBase>
  );
}

export function IconPlus(props) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </IconBase>
  );
}

export function IconChevron(props) {
  return (
    <IconBase {...props}>
      <path d="M6 9l6 6 6-6" />
    </IconBase>
  );
}

export function IconCheck(props) {
  return (
    <IconBase {...props}>
      <path d="M20 6L9 17l-5-5" />
    </IconBase>
  );
}

export function IconAlert(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </IconBase>
  );
}

export function IconInsights(props) {
  return (
    <IconBase {...props}>
      <path d="M21 12c-1 0-3-6-6-6s-3 6-6 6-3-4-6-4" />
    </IconBase>
  );
}

export function IconCalendar(props) {
  return (
    <IconBase {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h18" />
    </IconBase>
  );
}

export function IconClock(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </IconBase>
  );
}

export function IconTarget(props) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </IconBase>
  );
}

export function IconTrendUp(props) {
  return (
    <IconBase {...props}>
      <path d="M23 6l-9.5 9.5-5-5L1 18" />
      <path d="M17 6h6v6" />
    </IconBase>
  );
}

export function IconTrendDown(props) {
  return (
    <IconBase {...props}>
      <path d="M23 18l-9.5-9.5-5 5L1 6" />
      <path d="M17 18h6v-6" />
    </IconBase>
  );
}

export function IconRefresh(props) {
  return (
    <IconBase {...props}>
      <path d="M1 4v6h6" />
      <path d="M23 20v-6h-6" />
      <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
    </IconBase>
  );
}

export function IconSearch(props) {
  return (
    <IconBase {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </IconBase>
  );
}

export function IconFire(props) {
  return (
    <IconBase {...props}>
      <path d="M12 2c.5 3.5-1.5 6-1.5 6C12 10 14 9 14 9c0 3.5-2.5 6.5-6 6.5S2 15.5 2 12c0-4.5 4-8 4-8 0 3 1 5 2 6 1-2 3-5 4-8z" />
    </IconBase>
  );
}
