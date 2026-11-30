'use client';

import { useId, type ReactNode } from "react";

interface InputProps {
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  type: string;
  label?: string;
  labelBadge?: ReactNode;
  ariaLabel?: string;
  id?: string;
  name?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  /** Visual surface context for labels and error messages (`dark` for AuthShell glass cards, `light` for white/paper cards). */
  tone?: "dark" | "light";
  /** Extra classes for the wrapper div. */
  className?: string;
  /** Extra classes for the input element. */
  inputClassName?: string;
  /** Field level error message. Rendered with role="alert" and linked to the input. */
  error?: string;
  /** Extra guidance rendered below the input and linked to it. */
  hint?: string;
  /** Ids of external elements (e.g. a form level error) that describe this input. */
  ariaDescribedBy?: string;
}

export function Input({
  placeholder,
  value,
  onChange,
  onKeyDown,
  type,
  label,
  labelBadge,
  ariaLabel,
  id,
  name,
  autoComplete,
  inputMode,
  maxLength,
  required,
  disabled,
  tone = "dark",
  className,
  inputClassName,
  error,
  hint,
  ariaDescribedBy,
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [ariaDescribedBy, hintId, errorId].filter(Boolean).join(" ") || undefined;

  const isLight = tone === "light";
  const labelClass = isLight
    ? "block text-xs sm:text-sm font-medium text-texto-secundario mb-1.5"
    : "block text-sm text-turquesa-light mb-1.5";
  const hintClass = isLight
    ? "text-legenda text-texto-terciario mt-1"
    : "text-legenda text-turquesa-light/80 mt-1";
  const errorClass = isLight
    ? "w-full mt-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium"
    : "w-full mt-2 px-3 py-2 rounded-xl bg-coral/15 border border-coral/35 text-coral-light text-sm text-center font-medium";

  return (
    <div className={`flex flex-col w-full ${className ?? ""}`}>
      {label && (
        <label htmlFor={inputId} className={labelClass}>
          {label} {labelBadge}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        aria-label={ariaLabel}
        aria-invalid={!!error}
        aria-describedby={describedBy}
        autoComplete={autoComplete}
        inputMode={inputMode}
        maxLength={maxLength}
        required={required}
        disabled={disabled}
        className={`w-full bg-white text-sm text-texto-principal placeholder:text-texto-terciario squircle-border border ${
          error ? "border-coral-dark" : "border-borda-forte focus:border-turquesa-deep"
        } p-4 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${inputClassName ?? ""}`}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        type={type}
      />
      {hint && (
        <p id={hintId} className={hintClass}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </div>
  );
}
