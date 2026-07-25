import type { Difficulty } from "@prisma/client";
import { DIFFICULTY_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function DifficultyIndicator({
  difficulty,
  showLabel = true,
  className,
}: {
  difficulty: Difficulty;
  showLabel?: boolean;
  className?: string;
}) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} title={meta.description}>
      <span className="flex items-center gap-0.5" aria-hidden>
        {Array.from({ length: 4 }).map((_, i) => (
          <span
            key={i}
            className={cn("h-3 w-1 rounded-full", i < meta.level ? "bg-accent" : "bg-border")}
          />
        ))}
      </span>
      {showLabel && <span className="text-[12px] font-medium text-text-secondary">{meta.label}</span>}
    </span>
  );
}
