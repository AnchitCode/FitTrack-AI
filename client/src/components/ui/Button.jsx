import React from "react";

/**
 * Button — primary button primitive.
 *
 * Variants: primary (ember gradient), secondary (ghost), danger (red accent), ghost
 * Sizes: sm, md, lg
 * States: loading (spinner), disabled
 */

const VARIANT_STYLES = {
  primary:
    "text-white font-bold shadow-ft-glow-ember border-0 relative overflow-hidden " +
    "before:absolute before:inset-0 before:bg-[var(--gradient-primary)] before:transition-opacity " +
    "after:absolute after:inset-0 after:bg-white/0 after:transition-all hover:after:bg-white/10 " +
    "hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:hover:translate-y-0",
  secondary:
    "bg-ft-surface border border-ft-line text-ft-text font-semibold " +
    "hover:bg-ft-surface-2 hover:border-ft-line-strong active:bg-ft-surface-3 " +
    "disabled:opacity-40",
  danger:
    "bg-ft-red/10 border border-ft-red/20 text-ft-red font-semibold " +
    "hover:bg-ft-red/20 active:bg-ft-red/30 disabled:opacity-40",
  ghost:
    "bg-transparent border-0 text-ft-muted font-medium " +
    "hover:text-ft-text hover:bg-ft-surface-2 disabled:opacity-40",
};

const SIZE_STYLES = {
  sm: "px-3.5 py-1.5 text-[13px] rounded-ft-sm gap-1.5",
  md: "px-4 py-2.5 text-sm rounded-ft gap-2",
  lg: "px-6 py-3 text-sm rounded-ft-lg gap-2.5",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  children,
  className = "",
  as: Tag = "button",
  ...rest
}) {
  const base = "inline-flex items-center justify-center transition-all duration-200 cursor-pointer select-none";
  const variantClass = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const sizeClass = SIZE_STYLES[size] || SIZE_STYLES.md;

  return (
    <Tag
      className={`${base} ${variantClass} ${sizeClass} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent flex-shrink-0"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10">{children}</span>
    </Tag>
  );
}
