import React from "react";

/**
 * FormField — label + input wrapper with error state.
 * Label uses font-mono, errors use --red.
 */
export default function FormField({
  label,
  htmlFor,
  error,
  hint,
  required = false,
  className = "",
  children,
}) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ft-muted"
        >
          {label}
          {required && <span className="text-ft-red ml-0.5">*</span>}
        </label>
      )}
      {children}
      {hint && !error && (
        <p className="text-[11px] text-ft-faint">{hint}</p>
      )}
      {error && (
        <p className="text-[11px] text-ft-red font-medium" role="alert">{error}</p>
      )}
    </div>
  );
}

/**
 * Pre-styled input that can be used inside FormField.
 */
export function Input({ className = "", ...rest }) {
  return (
    <input
      className={`w-full rounded-ft-sm border border-ft-line bg-ft-surface px-3 py-2.5 text-sm text-ft-text placeholder:text-ft-faint focus:border-ft-ember focus:ring-1 focus:ring-ft-ember/30 outline-none transition-colors ${className}`}
      {...rest}
    />
  );
}
