import { cn } from "@/lib/utils";

export function TechPills({
  items,
  max,
  className,
}: {
  items: { id: string; name: string }[];
  max?: number;
  className?: string;
}) {
  const visible = max ? items.slice(0, max) : items;
  const remaining = max ? items.length - max : 0;

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {visible.map((item) => (
        <span
          key={item.id}
          className="rounded-sm border border-border bg-bg-subtle px-2 py-0.5 text-[12px] font-medium text-text-secondary"
        >
          {item.name}
        </span>
      ))}
      {remaining > 0 && (
        <span className="rounded-sm px-2 py-0.5 text-[12px] font-medium text-text-tertiary">+{remaining} more</span>
      )}
    </div>
  );
}
