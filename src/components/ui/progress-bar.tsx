import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  className,
  trackClassName,
}: {
  value: number;
  className?: string;
  trackClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-surface-hover", trackClassName)}>
      <div
        className={cn("h-full rounded-full bg-accent transition-[width] duration-300 ease-out", className)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
