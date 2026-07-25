import Image from "next/image";
import Link from "next/link";
import { Eye, ImageOff } from "lucide-react";
import type { toProjectCardDTO } from "@/server/dto/project.serializers";
import { StatusBadge } from "@/components/portfolio/status-badge";
import { DifficultyIndicator } from "@/components/portfolio/difficulty-indicator";
import { TechPills } from "@/components/portfolio/tech-pills";
import { Avatar } from "@/components/ui/avatar";
import { InteractiveCard } from "@/components/ui/card";
import { formatCompactNumber, formatDuration } from "@/lib/utils";

export type ProjectCardData = ReturnType<typeof toProjectCardDTO>;

export function ProjectCard({ project, showOwner = true }: { project: ProjectCardData; showOwner?: boolean }) {
  return (
    <Link href={`/p/${project.owner.username}/${project.slug}`} className="block h-full">
      <InteractiveCard className="flex h-full flex-col overflow-hidden">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-bg-subtle">
          {project.coverMedia ? (
            <Image
              src={project.coverMedia.url}
              alt={project.coverMedia.altText ?? project.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-text-tertiary">
              <ImageOff className="size-6" />
            </div>
          )}
          <div className="absolute left-2.5 top-2.5">
            <StatusBadge status={project.status} />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2.5 px-4 py-3.5">
          <div>
            <h3 className="truncate text-[14px] font-semibold text-text">{project.title}</h3>
            {project.tagline && <p className="mt-0.5 line-clamp-2 text-[12.5px] text-text-secondary">{project.tagline}</p>}
          </div>

          <TechPills items={project.technologies} max={4} />

          <div className="mt-auto flex items-center justify-between pt-1.5">
            <div className="flex items-center gap-2">
              {showOwner && (
                <>
                  <Avatar name={project.owner.name} src={project.owner.avatarUrl} size="sm" />
                  <span className="truncate text-[12px] font-medium text-text-secondary">{project.owner.name}</span>
                </>
              )}
              {!showOwner && project.difficulty && <DifficultyIndicator difficulty={project.difficulty} showLabel={false} />}
            </div>
            <div className="flex shrink-0 items-center gap-2 text-[12px] text-text-tertiary">
              {project.startDate && <span>{formatDuration(project.startDate, project.endDate, project.isOngoing)}</span>}
              <span className="flex items-center gap-1">
                <Eye className="size-3.5" />
                {formatCompactNumber(project.viewCount)}
              </span>
            </div>
          </div>
        </div>
      </InteractiveCard>
    </Link>
  );
}
