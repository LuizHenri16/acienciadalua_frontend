'use client';

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "navy";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps {
  /** Preferred button content (supports icons + text). Falls back to `name`. */
  children?: ReactNode;
  name?: string;
  loadingName?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretches to the container width. Defaults to `true`. */
  fullWidth?: boolean;
  /** Extra utility classes appended after the default recipe. */
  className?: string;
  loading?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  type?: "button" | "submit" | "reset";
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-turquesa-deep hover:opacity-90 text-white squircle-border shadow-md",
  secondary: "bg-azul-med hover:opacity-90 text-white squircle-border shadow-md",
  navy: "painel-btn-primary rounded-full",
  outline:
    "border-2 border-turquesa-dark bg-white text-turquesa-deep hover:bg-turquesa-deep hover:text-white squircle-border",
  ghost: "text-turquesa-deep hover:bg-turquesa-deep/10 squircle-border",
  danger: "bg-coral-dark hover:opacity-90 text-white squircle-border shadow-md",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-4 py-2.5 text-xs",
  md: "px-6 py-3 text-sm",
  lg: "px-6 py-4 text-sm sm:text-base",
};

export function Button({
  children,
  name,
  loadingName,
  onClick,
  variant = "primary",
  size = "lg",
  fullWidth = true,
  className,
  loading = false,
  disabled = false,
  ariaLabel,
  type = "button",
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const labelText = typeof children === "string" ? children : name;

  const classes = [
    "inline-flex items-center justify-center gap-2 font-bold transition-all duration-200 cursor-pointer active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100",
    fullWidth ? "w-full" : "w-auto",
    SIZE_CLASSES[size],
    VARIANT_CLASSES[variant],
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={classes}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-label={ariaLabel ?? (loading ? loadingName || "Carregando..." : labelText)}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
          <span>{loadingName || labelText || "Carregando..."}</span>
        </>
      ) : (
        children ?? <span>{name}</span>
      )}
    </button>
  );
}
