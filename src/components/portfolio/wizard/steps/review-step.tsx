"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Skill, Technology } from "@prisma/client";
import { Check, ExternalLink, Eye, Rocket, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useToast } from "@/components/ui/toast";
import { ApiClientError, apiPatch } from "@/lib/api-client";
import { StepSection } from "@/components/portfolio/wizard/wizard-ui";
import { StatusBadge } from "@/components/portfolio/status-badge";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

function buildChecklist(project: OwnerProjectData) {
  return [
    { label: "Title", met: Boolean(project.title?.trim()) },
    { label: "Tagline", met: Boolean(project.tagline?.trim()) },
    { label: "One-sentence summary", met: Boolean(project.summary?.trim()) },
    { label: "Category", met: Boolean(project.category) },
    { label: "Difficulty", met: Boolean(project.difficulty) },
    { label: "Cover image", met: Boolean(project.coverMediaId) },
    { label: "At least one technology", met: (project.technologies as Technology[]).length > 0 },
    { label: "At least one skill", met: (project.skills as Skill[]).length > 0 },
  ];
}

export function ReviewStep({
  project,
  onSaved,
  onPrev,
}: {
  project: OwnerProjectData;
  onSaved: (project: OwnerProjectData) => void;
  onPrev: () => void;
}) {
  const { push } = useToast();
  const router = useRouter();
  const [publishing, setPublishing] = useState(false);

  const checklist = buildChecklist(project);
  const ready = checklist.every((c) => c.met);

  async function togglePublish(published: boolean) {
    setPublishing(true);
    try {
      const updated = await apiPatch<OwnerProjectData>(`/api/v1/projects/${project.id}/publish`, { published });
      onSaved(updated);
      push({ title: published ? "Project published" : "Project unpublished", tone: "success" });
      if (published) router.push(`/portfolio/projects/${project.id}`);
    } catch (err) {
      if (err instanceof ApiClientError) {
        push({ title: err.message, description: (err.details as { missing?: string[] })?.missing?.join(", "), tone: "error" });
      } else {
        push({ title: "Couldn't publish project", tone: "error" });
      }
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-text">Review & publish</h2>
        <StatusBadge status={project.status} />
      </div>

      <StepSection title="Project completeness">
        <div className="flex items-center gap-3">
          <ProgressBar value={project.completeness} className="flex-1" />
          <span className="text-[13px] font-medium tabular-nums text-text">{project.completeness}%</span>
        </div>
        <p className="text-[12.5px] text-text-secondary">
          A more complete project (story, metrics, skills) ranks higher in search and gives recruiters more to evaluate.
        </p>
      </StepSection>

      <StepSection title="Ready to publish?" description="These are required before this project can go live.">
        <ul className="flex flex-col gap-1.5">
          {checklist.map((item) => (
            <li key={item.label} className="flex items-center gap-2 text-[13px]">
              {item.met ? <Check className="size-3.5 text-success" /> : <X className="size-3.5 text-text-tertiary" />}
              <span className={item.met ? "text-text" : "text-text-tertiary"}>{item.label}</span>
            </li>
          ))}
        </ul>
      </StepSection>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-5">
        {project.published ? (
          <>
            <Badge tone="success">Published</Badge>
            <Button asChild variant="secondary" size="md">
              <Link href={`/p/${project.owner.username}/${project.slug}`} target="_blank">
                <ExternalLink className="size-3.5" />
                View live
              </Link>
            </Button>
            <Button variant="ghost" size="md" onClick={() => togglePublish(false)} loading={publishing}>
              Unpublish
            </Button>
          </>
        ) : (
          <>
            <Button variant="primary" size="md" onClick={() => togglePublish(true)} loading={publishing} disabled={!ready}>
              <Rocket className="size-3.5" />
              Publish project
            </Button>
            <Button asChild variant="secondary" size="md">
              <Link href={`/portfolio/projects/${project.id}`}>
                <Eye className="size-3.5" />
                Preview
              </Link>
            </Button>
          </>
        )}
        <Button asChild variant="ghost" size="md" className="ml-auto">
          <Link href="/portfolio">Back to dashboard</Link>
        </Button>
      </div>

      <div className="flex justify-start">
        <Button variant="ghost" size="md" onClick={onPrev} type="button">
          Back
        </Button>
      </div>
    </div>
  );
}
