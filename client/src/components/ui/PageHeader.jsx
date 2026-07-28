import React from "react";

/**
 * PageHeader — consistent page heading with font-display title,
 * optional font-mono subtitle, optional greeting, and optional action slot.
 */
export default function PageHeader({
  title,
  subtitle,
  greeting,
  action,
  className = "",
}) {
  return (
    <div className={`mb-8 ${className}`}>
      {greeting && (
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ft-text mb-1">
          {greeting}
        </h1>
      )}
      {title && !greeting && (
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ft-text">
          {title}
        </h1>
      )}
      <div className="flex items-end justify-between gap-4 mt-1 flex-wrap">
        <div>
          {greeting && title && (
            <h2 className="font-display text-lg font-bold text-ft-text">{title}</h2>
          )}
          {subtitle && (
            <p className="font-mono text-xs text-ft-faint mt-0.5">{subtitle}</p>
          )}
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  );
}
