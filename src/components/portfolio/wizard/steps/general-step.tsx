"use client";

import { useMemo, useState } from "react";
import type { Difficulty, ProjectRoleType, ProjectStatus } from "@prisma/client";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { apiPatch } from "@/lib/api-client";
import { useAutosave } from "@/components/portfolio/wizard/use-autosave";
import { SaveStatusBadge, StepFooter, StepSection } from "@/components/portfolio/wizard/wizard-ui";
import { PROJECT_CATEGORIES, DIFFICULTY_META, ROLE_TYPE_META, STATUS_META, STATUS_ORDER, DIFFICULTY_ORDER } from "@/lib/constants";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

function toDateInput(value: Date | string | null): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toISOString().slice(0, 10);
}

type FormState = {
  title: string;
  tagline: string;
  summary: string;
  category: string;
  subcategory: string;
  status: ProjectStatus;
  roleType: ProjectRoleType;
  teamSize: string;
  contributionLevel: string;
  difficulty: Difficulty | "";
  startDate: string;
  endDate: string;
  isOngoing: boolean;
  architectureStyle: string;
};

function toFormState(project: OwnerProjectData): FormState {
  return {
    title: project.title ?? "",
    tagline: project.tagline ?? "",
    summary: project.summary ?? "",
    category: project.category ?? "",
    subcategory: project.subcategory ?? "",
    status: project.status,
    roleType: project.roleType,
    teamSize: project.teamSize ? String(project.teamSize) : "",
    contributionLevel: project.contributionLevel ?? "",
    difficulty: project.difficulty ?? "",
    startDate: toDateInput(project.startDate),
    endDate: toDateInput(project.endDate),
    isOngoing: project.isOngoing,
    architectureStyle: project.architectureStyle ?? "",
  };
}

export function GeneralStep({
  project,
  onSaved,
  onNext,
}: {
  project: OwnerProjectData;
  onSaved: (project: OwnerProjectData) => void;
  onNext: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => toFormState(project));

  async function persist(value: FormState) {
    const updated = await apiPatch<OwnerProjectData>(`/api/v1/projects/${project.id}`, {
      title: value.title,
      tagline: value.tagline || null,
      summary: value.summary || null,
      category: value.category || null,
      subcategory: value.subcategory || null,
      status: value.status,
      roleType: value.roleType,
      teamSize: value.teamSize ? Number(value.teamSize) : null,
      contributionLevel: value.contributionLevel || null,
      difficulty: value.difficulty || null,
      startDate: value.startDate || null,
      endDate: value.isOngoing ? null : value.endDate || null,
      isOngoing: value.isOngoing,
      architectureStyle: value.architectureStyle || null,
    });
    onSaved(updated);
  }

  const { status, flushNow } = useAutosave(form, persist);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const showTeamSize = form.roleType === "TEAM" || form.roleType === "COMPANY";

  const canContinue = useMemo(() => form.title.trim().length >= 3, [form.title]);

  async function handleNext() {
    await flushNow();
    onNext();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-text">General</h2>
        <SaveStatusBadge status={status} />
      </div>

      <StepSection title="Basics" description="What is this project, in one line?">
        <Field label="Title" required>
          <Input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Pulse — Realtime Analytics Platform" maxLength={120} />
        </Field>
        <Field label="Tagline" hint="One punchy sentence — shows on cards and the hero.">
          <Input value={form.tagline} onChange={(e) => update("tagline", e.target.value)} placeholder="e.g. Realtime analytics that doesn't fall over at scale." maxLength={140} />
        </Field>
        <Field label="One-sentence summary" hint="A slightly more descriptive sentence for search results.">
          <Textarea rows={2} value={form.summary} onChange={(e) => update("summary", e.target.value)} maxLength={280} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Category">
            <Select value={form.category} onChange={(e) => update("category", e.target.value)}>
              <option value="">Select a category</option>
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Subcategory" hint="Optional — a more specific label.">
            <Input value={form.subcategory} onChange={(e) => update("subcategory", e.target.value)} placeholder="e.g. Marketplace" maxLength={60} />
          </Field>
        </div>
      </StepSection>

      <StepSection title="Status, role & difficulty">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Field label="Status">
            <Select value={form.status} onChange={(e) => update("status", e.target.value as ProjectStatus)}>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Role">
            <Select value={form.roleType} onChange={(e) => update("roleType", e.target.value as ProjectRoleType)}>
              {(Object.keys(ROLE_TYPE_META) as ProjectRoleType[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_TYPE_META[r].label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Difficulty">
            <Select value={form.difficulty} onChange={(e) => update("difficulty", e.target.value as Difficulty)}>
              <option value="">Select difficulty</option>
              {DIFFICULTY_ORDER.map((d) => (
                <option key={d} value={d}>
                  {DIFFICULTY_META[d].label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {showTeamSize && (
            <Field label="Team size">
              <Input type="number" min={1} max={1000} value={form.teamSize} onChange={(e) => update("teamSize", e.target.value)} />
            </Field>
          )}
          <Field label="Your contribution" hint="e.g. Tech Lead, Solo builder, Backend Lead">
            <Input value={form.contributionLevel} onChange={(e) => update("contributionLevel", e.target.value)} maxLength={80} />
          </Field>
        </div>
        <Field label="Architecture style" hint="e.g. Microservices, Modular monolith, Serverless">
          <Input value={form.architectureStyle} onChange={(e) => update("architectureStyle", e.target.value)} maxLength={100} />
        </Field>
      </StepSection>

      <StepSection title="Duration">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <Input type="date" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} />
          </Field>
          {!form.isOngoing && (
            <Field label="End date">
              <Input type="date" value={form.endDate} onChange={(e) => update("endDate", e.target.value)} />
            </Field>
          )}
        </div>
        <label className="flex items-center gap-2 text-[13px] text-text-secondary">
          <input type="checkbox" checked={form.isOngoing} onChange={(e) => update("isOngoing", e.target.checked)} className="size-3.5 rounded-sm border-border accent-accent" />
          This project is ongoing
        </label>
      </StepSection>

      <StepFooter onNext={handleNext} nextDisabled={!canContinue} hidePrev />
    </div>
  );
}
