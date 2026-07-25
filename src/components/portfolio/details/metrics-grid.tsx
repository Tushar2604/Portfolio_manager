import type { ProjectMetric } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { METRIC_META } from "@/lib/constants";

export function MetricsGrid({ metrics }: { metrics: ProjectMetric[] }) {
  if (metrics.length === 0) return null;
  const sorted = [...metrics].sort((a, b) => a.order - b.order);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {sorted.map((metric) => {
            const meta = METRIC_META[metric.key];
            return (
              <div key={metric.id}>
                <p className="text-[18px] font-semibold tabular-nums tracking-tight text-text">
                  {metric.value}
                  {meta.unit && <span className="ml-1 text-[12px] font-medium text-text-tertiary">{meta.unit}</span>}
                </p>
                <p className="mt-0.5 text-[12px] text-text-secondary">{meta.label}</p>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
