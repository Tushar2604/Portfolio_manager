import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stepper({
  steps,
  activeKey,
  completedKeys,
  onStepClick,
}: {
  steps: { key: string; label: string; description?: string }[];
  activeKey: string;
  completedKeys: Set<string>;
  onStepClick?: (key: string) => void;
}) {
  return (
    <ol className="flex flex-col gap-1">
      {steps.map((step, i) => {
        const active = step.key === activeKey;
        const done = completedKeys.has(step.key);
        const clickable = Boolean(onStepClick) && (done || active);
        return (
          <li key={step.key}>
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onStepClick?.(step.key)}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left transition-fast",
                active ? "bg-accent-subtle" : clickable ? "hover:bg-surface-hover" : "cursor-default",
              )}
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold",
                  active
                    ? "border-accent bg-accent text-text-on-accent"
                    : done
                      ? "border-accent bg-accent-subtle text-accent"
                      : "border-border text-text-tertiary",
                )}
              >
                {done && !active ? <Check className="size-3" /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className={cn("block truncate text-[13px] font-medium", active ? "text-accent" : "text-text")}>
                  {step.label}
                </span>
                {step.description && <span className="block truncate text-[12px] text-text-tertiary">{step.description}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
