import { cn } from "@/lib/utils";

/**
 * Circular completion gauge — the product's one recurring signature motif
 * for scores/completion (Profile Completion, Portfolio Strength, per-project
 * completeness). Deliberately not reused as decoration elsewhere.
 */
export function SignalRing({
  value,
  size = 56,
  strokeWidth = 5,
  label,
  className,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  return (
    <div className={cn("relative inline-flex shrink-0 items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`${clamped}% complete`}>
        <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--color-border)" strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500 ease-out motion-reduce:transition-none"
        />
      </svg>
      <span
        className="absolute font-semibold tabular-nums text-text"
        style={{ fontSize: Math.max(10, Math.round(size * 0.24)) }}
      >
        {label ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  );
}
