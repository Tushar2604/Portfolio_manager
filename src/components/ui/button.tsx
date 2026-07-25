import { cloneElement, forwardRef, isValidElement } from "react";
import type { ButtonHTMLAttributes, ReactElement } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const VARIANTS = {
  primary: "bg-accent text-text-on-accent border border-transparent hover:bg-accent-hover",
  secondary: "bg-surface text-text border border-border hover:bg-surface-hover hover:border-border-strong",
  ghost: "bg-transparent text-text-secondary border border-transparent hover:bg-surface-hover hover:text-text",
  danger: "bg-danger text-white border border-transparent hover:opacity-90",
  outline: "bg-transparent text-text border border-border hover:bg-surface-hover",
} as const;

const SIZES = {
  sm: "h-7 px-2.5 text-[13px] gap-1.5",
  md: "h-9 px-3.5 text-[13px] gap-2",
  lg: "h-10 px-4 text-sm gap-2",
} as const;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  loading?: boolean;
  /** Merge button styles + behavior onto a single child element (e.g. next/link) instead of rendering a <button>. */
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "secondary", size = "md", loading, disabled, children, asChild, ...props }, ref) => {
    const classes = cn(
      "inline-flex items-center justify-center rounded-md font-medium transition-base",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      "active:translate-y-px",
      VARIANTS[variant],
      SIZES[size],
      className,
    );

    if (asChild && isValidElement(children)) {
      const child = children as ReactElement<{ className?: string }>;
      return cloneElement(child, {
        className: cn(classes, child.props.className),
        ...props,
      } as Record<string, unknown>);
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={classes}
        {...props}
      >
        {loading && <Loader2 className="size-3.5 animate-spin" aria-hidden />}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";
