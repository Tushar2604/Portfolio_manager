import Image from "next/image";
import { Calendar, ImageOff, Users } from "lucide-react";
import { StatusBadge } from "@/components/portfolio/status-badge";
import { DifficultyIndicator } from "@/components/portfolio/difficulty-indicator";
import { TechPills } from "@/components/portfolio/tech-pills";
import { ROLE_TYPE_META } from "@/lib/constants";
import { formatDuration } from "@/lib/utils";
import type { Media, ProjectRoleType, ProjectStatus, Difficulty, Technology } from "@prisma/client";

export function HeroSection({
  title,
  tagline,
  coverMedia,
  status,
  difficulty,
  roleType,
  teamSize,
  startDate,
  endDate,
  isOngoing,
  technologies,
  actions,
}: {
  title: string;
  tagline: string | null;
  coverMedia: Media | null;
  status: ProjectStatus;
  difficulty: Difficulty | null;
  roleType: ProjectRoleType;
  teamSize: number | null;
  startDate: Date | string | null;
  endDate: Date | string | null;
  isOngoing: boolean;
  technologies: Technology[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="relative aspect-[21/9] w-full overflow-hidden rounded-lg border border-border bg-bg-subtle">
        {coverMedia ? (
          <Image src={coverMedia.url} alt={coverMedia.altText ?? title} fill priority sizes="(max-width: 768px) 100vw, 900px" className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-text-tertiary">
            <ImageOff className="size-8" />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={status} />
          {difficulty && <DifficultyIndicator difficulty={difficulty} />}
          <span className="flex items-center gap-1.5 text-[12px] font-medium text-text-secondary">
            <Users className="size-3.5 text-text-tertiary" />
            {ROLE_TYPE_META[roleType].label}
            {teamSize ? ` · ${teamSize} people` : ""}
          </span>
          {startDate && (
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-text-secondary">
              <Calendar className="size-3.5 text-text-tertiary" />
              {formatDuration(startDate, endDate, isOngoing)}
            </span>
          )}
        </div>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <h1 className="text-[26px] font-semibold tracking-tight text-text">{title}</h1>
            {tagline && <p className="mt-1.5 max-w-2xl text-[15px] text-text-secondary">{tagline}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>

        <TechPills items={technologies} />
      </div>
    </div>
  );
}
