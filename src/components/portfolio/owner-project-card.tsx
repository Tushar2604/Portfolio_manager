import Image from "next/image";
import Link from "next/link";
import { Eye, ImageOff, Pencil, Bookmark } from "lucide-react";
import type { toProjectOwnerDTO } from "@/server/dto/project.serializers";
import { StatusBadge } from "@/components/portfolio/status-badge";
import { TechPills } from "@/components/portfolio/tech-pills";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { formatCompactNumber, formatRelativeTime } from "@/lib/utils";

export type OwnerProjectData = ReturnType<typeof toProjectOwnerDTO>;

export function OwnerProjectCard({ project }: { project: OwnerProjectData }) {
  return (
    <Card className="flex flex-col overflow-hidden sm:flex-row">
      <Link href={`/portfolio/projects/${project.id}`} className="relative block aspect-[16/9] shrink-0 bg-bg-subtle sm:aspect-square sm:w-40">
        {project.coverMedia ? (
          <Image src={project.coverMedia.url} alt={project.title} fill sizes="160px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-text-tertiary">
            <ImageOff className="size-6" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 px-4 py-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/portfolio/projects/${project.id}`} className="truncate text-[14px] font-semibold text-text hover:text-accent">
              {project.title}
            </Link>
            {project.tagline && <p className="mt-0.5 line-clamp-1 text-[12.5px] text-text-secondary">{project.tagline}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <StatusBadge status={project.status} />
            {!project.published && <Badge tone="warning">Draft</Badge>}
          </div>
        </div>

        <TechPills items={project.technologies} max={5} />

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 text-[12px] text-text-tertiary">
            <span className="flex items-center gap-1">
              <Eye className="size-3.5" />
              {formatCompactNumber(project.viewCount)}
            </span>
            <span className="flex items-center gap-1">
              <Bookmark className="size-3.5" />
              {formatCompactNumber(project.bookmarkCount)}
            </span>
            <span>Updated {formatRelativeTime(project.updatedAt)}</span>
          </div>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/portfolio/projects/${project.id}/edit`}>
              <Pencil className="size-3.5" />
              Edit
            </Link>
          </Button>
        </div>

        {!project.published && (
          <div className="flex items-center gap-2 border-t border-border pt-2.5">
            <ProgressBar value={project.completeness} className="flex-1" />
            <span className="shrink-0 text-[11px] font-medium text-text-tertiary">{project.completeness}% complete</span>
          </div>
        )}
      </div>
    </Card>
  );
}
