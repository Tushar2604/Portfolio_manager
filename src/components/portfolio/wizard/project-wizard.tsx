"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Skill, Technology } from "@prisma/client";
import { ArrowUpRight } from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { WIZARD_STEPS, type WizardStepKey } from "@/lib/constants";
import type { TagOption } from "@/components/ui/tag-multi-select";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";
import { GeneralStep } from "@/components/portfolio/wizard/steps/general-step";
import { MediaStep } from "@/components/portfolio/wizard/steps/media-step";
import { TechnicalStep } from "@/components/portfolio/wizard/steps/technical-step";
import { MetricsStep } from "@/components/portfolio/wizard/steps/metrics-step";
import { SkillsStep } from "@/components/portfolio/wizard/steps/skills-step";
import { ReviewStep } from "@/components/portfolio/wizard/steps/review-step";

function computeCompletedKeys(project: OwnerProjectData): Set<WizardStepKey> {
  const done = new Set<WizardStepKey>();
  if (project.title?.trim()) done.add("general");
  if (project.coverMediaId || project.media.length > 0) done.add("media");
  if (project.descriptionHtml?.trim() || project.problemStatement?.trim()) done.add("technical");
  if (project.metrics.length > 0 || project.github) done.add("metrics");
  if ((project.technologies as Technology[]).length > 0 || (project.skills as Skill[]).length > 0) done.add("skills");
  if (project.published) done.add("review");
  return done;
}

export function ProjectWizard({
  project: initialProject,
  skillOptions,
  technologyOptions,
}: {
  project: OwnerProjectData;
  skillOptions: TagOption[];
  technologyOptions: TagOption[];
}) {
  const [project, setProject] = useState(initialProject);
  const [activeStep, setActiveStep] = useState<WizardStepKey>("general");

  const completedKeys = useMemo(() => computeCompletedKeys(project), [project]);

  function goTo(key: WizardStepKey) {
    setActiveStep(key);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goNext() {
    const idx = WIZARD_STEPS.findIndex((s) => s.key === activeStep);
    if (idx < WIZARD_STEPS.length - 1) goTo(WIZARD_STEPS[idx + 1].key);
  }

  function goPrev() {
    const idx = WIZARD_STEPS.findIndex((s) => s.key === activeStep);
    if (idx > 0) goTo(WIZARD_STEPS[idx - 1].key);
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-[220px_minmax(0,680px)]">
      <aside className="md:sticky md:top-20 md:self-start">
        <p className="mb-3 truncate text-[13px] font-semibold text-text">{project.title || "Untitled project"}</p>
        <Stepper steps={WIZARD_STEPS as unknown as { key: string; label: string; description?: string }[]} activeKey={activeStep} completedKeys={completedKeys} onStepClick={(key) => goTo(key as WizardStepKey)} />
        <Link
          href={`/portfolio/projects/${project.id}`}
          className="mt-4 flex items-center gap-1 border-t border-border pt-4 text-[12px] font-medium text-text-tertiary transition-fast hover:text-text"
        >
          Preview project
          <ArrowUpRight className="size-3" />
        </Link>
      </aside>

      <div>
        {activeStep === "general" && <GeneralStep project={project} onSaved={setProject} onNext={goNext} />}
        {activeStep === "media" && <MediaStep project={project} onSaved={setProject} onNext={goNext} onPrev={goPrev} />}
        {activeStep === "technical" && <TechnicalStep project={project} onSaved={setProject} onNext={goNext} onPrev={goPrev} />}
        {activeStep === "metrics" && <MetricsStep project={project} onSaved={setProject} onNext={goNext} onPrev={goPrev} />}
        {activeStep === "skills" && (
          <SkillsStep project={project} skillOptions={skillOptions} technologyOptions={technologyOptions} onSaved={setProject} onNext={goNext} onPrev={goPrev} />
        )}
        {activeStep === "review" && <ReviewStep project={project} onSaved={setProject} onPrev={goPrev} />}
      </div>
    </div>
  );
}
