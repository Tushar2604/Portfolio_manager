import type { ProjectStatus } from "@prisma/client";
import { STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 rounded-sm border border-transparent px-2 py-0.5 text-[12px] font-medium", className)}
      style={{ color: meta.color, backgroundColor: meta.bg }}
      title={meta.description}
    >
      <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden />
      {meta.label}
    </span>
  );
}
