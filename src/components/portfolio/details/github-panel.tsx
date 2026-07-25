import Link from "next/link";
import type { ProjectGithub } from "@prisma/client";
import { ExternalLink, GitFork, Lock, Star, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCompactNumber, formatRelativeTime } from "@/lib/utils";

export function GithubPanel({ github }: { github: (Omit<ProjectGithub, "repoUrl"> & { repoUrl: string | null }) | null }) {
  if (!github) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>GitHub</CardTitle>
        <Badge tone={github.visibility === "PUBLIC" ? "neutral" : "outline"}>
          {github.visibility === "PRIVATE" && <Lock className="size-3" />}
          {github.visibility === "PUBLIC" ? "Public" : "Private"}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {github.starsCount != null && (
            <Stat icon={Star} label="Stars" value={formatCompactNumber(github.starsCount)} />
          )}
          {github.forksCount != null && <Stat icon={GitFork} label="Forks" value={formatCompactNumber(github.forksCount)} />}
          {github.contributorsCount != null && <Stat icon={Users} label="Contributors" value={formatCompactNumber(github.contributorsCount)} />}
          {github.primaryLanguage && <Stat label="Primary language" value={github.primaryLanguage} />}
          {github.commitCount != null && <Stat label="Commits" value={formatCompactNumber(github.commitCount)} />}
          {github.lastCommitAt && <Stat label="Last commit" value={formatRelativeTime(github.lastCommitAt)} />}
        </div>
        {github.repoUrl && (
          <Link
            href={github.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline"
          >
            View repository
            <ExternalLink className="size-3.5" />
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ icon: Icon, label, value }: { icon?: typeof Star; label: string; value: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-[15px] font-semibold tabular-nums text-text">
        {Icon && <Icon className="size-3.5 text-text-tertiary" />}
        {value}
      </p>
      <p className="text-[11.5px] text-text-tertiary">{label}</p>
    </div>
  );
}
