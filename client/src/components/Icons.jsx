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
