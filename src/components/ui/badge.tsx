import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const TONES = {
  neutral: "bg-surface-hover text-text-secondary border-border",
  accent: "bg-accent-subtle text-accent border-accent-border",
  success: "bg-success-subtle text-success border-transparent",
  warning: "bg-warning-subtle text-warning border-transparent",
  danger: "bg-danger-subtle text-danger border-transparent",
  outline: "bg-transparent text-text-secondary border-border",
} as const;

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof TONES;
  dotColor?: string;
}

export function Badge({ className, tone = "neutral", dotColor, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[12px] font-medium leading-5",
        TONES[tone],
        className,
      )}
      {...props}
    >
      {dotColor && <span className="size-1.5 rounded-full shrink-0" style={{ backgroundColor: dotColor }} aria-hidden />}
      {children}
    </span>
  );
}
