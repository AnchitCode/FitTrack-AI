import React from "react";

/**
 * AppCard — primary card primitive for the design system.
 *
 * Variants:
 *   default     — --surface bg, --line border
 *   elevated    — --surface-2 bg (raised context)
 *   interactive — hover lift + ember glow
 *   success     — subtle --green left border accent
 *   warning     — subtle --gold left border accent
 *   danger      — subtle --red left border accent
 *
 * Usage:
 *   <AppCard variant="elevated" hover>
 *     <AppCard.Header title="Title" subtitle="Sub" action={<Button />} />
 *     <AppCard.Body>...</AppCard.Body>
 *   </AppCard>
 */

const VARIANT_STYLES = {
  default: "bg-ft-surface border-ft-line",
  elevated: "bg-ft-surface-2 border-ft-line",
  interactive:
    "bg-ft-surface border-ft-line hover:-translate-y-0.5 hover:shadow-ft-glow-ember transition-all duration-200 cursor-pointer",
  success: "bg-ft-surface border-l-2 border-l-ft-green border-t border-r border-b border-t-ft-line border-r-ft-line border-b-ft-line",
  warning: "bg-ft-surface border-l-2 border-l-ft-gold border-t border-r border-b border-t-ft-line border-r-ft-line border-b-ft-line",
  danger: "bg-ft-surface border-l-2 border-l-ft-red border-t border-r border-b border-t-ft-line border-r-ft-line border-b-ft-line",
};

function AppCard({ variant = "default", hover = false, className = "", children, onClick, ...rest }) {
  const base = "rounded-ft-lg border overflow-hidden";
  const variantClass = VARIANT_STYLES[variant] || VARIANT_STYLES.default;
  const hoverClass = hover && variant !== "interactive"
    ? "hover:-translate-y-0.5 hover:shadow-ft-glow-ember transition-all duration-200"
    : "";

  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      className={`${base} ${variantClass} ${hoverClass} ${className}`}
      onClick={onClick}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function Header({ title, subtitle, action, className = "", children }) {
  if (children) {
    return <div className={`px-5 pt-5 pb-0 ${className}`}>{children}</div>;
  }

  return (
    <div className={`px-5 pt-5 pb-0 flex items-start justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        {title && (
          <h3 className="font-display text-base font-bold text-ft-text tracking-tight truncate">
            {title}
          </h3>
        )}
        {subtitle && (
          <p className="font-mono text-xs text-ft-faint mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

function Body({ className = "", children }) {
  return <div className={`px-5 py-4 ${className}`}>{children}</div>;
}

function Footer({ className = "", children }) {
  return (
    <div className={`px-5 py-3 border-t border-ft-line ${className}`}>
      {children}
    </div>
  );
}

AppCard.Header = Header;
AppCard.Body = Body;
AppCard.Footer = Footer;

export default AppCard;
