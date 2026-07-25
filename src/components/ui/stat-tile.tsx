import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  icon: Icon,
  trend,
  className,
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: { direction: "up" | "down" | "flat"; label: string };
  className?: string;
}) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface px-4 py-3.5", className)}>
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-text-secondary">{label}</span>
        {Icon && <Icon className="size-3.5 text-text-tertiary" />}
      </div>
      <div className="mt-1.5 flex items-baseline gap-2">
        <span className="text-[22px] font-semibold tracking-tight text-text">{value}</span>
        {trend && (
          <span
            className={cn(
              "text-[12px] font-medium",
              trend.direction === "up" ? "text-success" : trend.direction === "down" ? "text-danger" : "text-text-tertiary",
            )}
          >
            {trend.label}
          </span>
        )}
      </div>
    </div>
  );
}
