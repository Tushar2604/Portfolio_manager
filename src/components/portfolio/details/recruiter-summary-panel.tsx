import { Check, Gauge, Layers, Users, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import type { buildRecruiterSummary } from "@/server/dto/project.serializers";

export function RecruiterSummaryPanel({ summary }: { summary: ReturnType<typeof buildRecruiterSummary> }) {
  return (
    <Card className="border-accent-border bg-accent-subtle">
      <CardHeader className="border-b-accent-border">
        <CardTitle className="flex items-center gap-2 text-accent">
          <Gauge className="size-4" />
          Recruiter Summary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-[20px] font-semibold tabular-nums text-text">{summary.complexityScore}</p>
            <p className="text-[11.5px] text-text-secondary">Complexity score</p>
          </div>
          <div>
            <p className="text-[13px] font-semibold text-text">{summary.estimatedExperience}</p>
            <p className="text-[11.5px] text-text-secondary">Estimated experience</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-[13px] font-semibold text-text">
              <Users className="size-3.5 text-text-tertiary" />
              {summary.contributionLevel ?? "—"}
            </p>
            <p className="text-[11.5px] text-text-secondary">Contribution level</p>
          </div>
          <div>
            <p className="flex items-center gap-1 text-[13px] font-semibold text-text">
              <Layers className="size-3.5 text-text-tertiary" />
              {summary.teamSize ?? "—"}
            </p>
            <p className="text-[11.5px] text-text-secondary">Team size</p>
          </div>
        </div>

        <div className="mt-4">
          <ProgressBar value={summary.complexityScore} />
        </div>

        <div className="mt-4 border-t border-accent-border pt-4">
          <p className="mb-2 text-[12px] font-medium text-text">Code quality indicators</p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {summary.codeQualityIndicators.map((indicator) => (
              <li key={indicator.label} className="flex items-center gap-2 text-[12.5px]">
                {indicator.present ? <Check className="size-3.5 text-success" /> : <X className="size-3.5 text-text-tertiary" />}
                <span className={indicator.present ? "text-text" : "text-text-tertiary"}>{indicator.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
