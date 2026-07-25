import type { ProjectMilestone } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatFullDate } from "@/lib/utils";

export function Timeline({ milestones }: { milestones: ProjectMilestone[] }) {
  if (milestones.length === 0) return null;
  const sorted = [...milestones].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <Card>
      <CardHeader>
        <CardTitle>Timeline</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="flex flex-col gap-5">
          {sorted.map((m, i) => (
            <li key={m.id} className="relative flex gap-3.5 pl-0.5">
              <div className="flex flex-col items-center">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-accent" />
                {i < sorted.length - 1 && <span className="w-px flex-1 bg-border" />}
              </div>
              <div className="pb-1">
                <p className="text-[12px] font-medium text-text-tertiary">{formatFullDate(m.date)}</p>
                <p className="mt-0.5 text-[13.5px] font-medium text-text">{m.title}</p>
                {m.description && <p className="mt-0.5 text-[12.5px] text-text-secondary">{m.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
    </Card>
  );
}
