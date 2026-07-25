import { Check, Loader2, CloudAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SaveStatus } from "@/components/portfolio/wizard/use-autosave";

export function SaveStatusBadge({ status }: { status: SaveStatus }) {
  if (status === "idle") return null;
  const config = {
    saving: { icon: Loader2, label: "Saving…", className: "text-text-tertiary", spin: true },
    saved: { icon: Check, label: "Saved", className: "text-success", spin: false },
    error: { icon: CloudAlert, label: "Couldn't save", className: "text-danger", spin: false },
  }[status];
  const Icon = config.icon;
  return (
    <span className={cn("flex items-center gap-1.5 text-[12px] font-medium", config.className)}>
      <Icon className={cn("size-3.5", config.spin && "animate-spin")} />
      {config.label}
    </span>
  );
}

export function StepFooter({
  onPrev,
  onNext,
  nextLabel = "Continue",
  nextDisabled,
  nextLoading,
  hidePrev,
}: {
  onPrev?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextLoading?: boolean;
  hidePrev?: boolean;
}) {
  return (
    <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
      {!hidePrev && onPrev ? (
        <Button variant="ghost" size="md" onClick={onPrev} type="button">
          Back
        </Button>
      ) : (
        <span />
      )}
      <Button variant="primary" size="md" onClick={onNext} disabled={nextDisabled} loading={nextLoading} type="button">
        {nextLabel}
      </Button>
    </div>
  );
}

export function StepSection({ title, description, children, className }: { title: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-4 rounded-lg border border-border bg-surface p-5", className)}>
      <div>
        <h3 className="text-[14px] font-semibold text-text">{title}</h3>
        {description && <p className="mt-0.5 text-[12.5px] text-text-secondary">{description}</p>}
      </div>
      {children}
    </div>
  );
}
