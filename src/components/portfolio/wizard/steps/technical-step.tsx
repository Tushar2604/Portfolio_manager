"use client";

import { useState } from "react";
import { Field, Textarea } from "@/components/ui/input";
import { apiPatch } from "@/lib/api-client";
import { RichTextEditor, type RichTextValue } from "@/components/portfolio/rich-text-editor";
import { useAutosave } from "@/components/portfolio/wizard/use-autosave";
import { SaveStatusBadge, StepFooter, StepSection } from "@/components/portfolio/wizard/wizard-ui";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

type FormState = {
  descriptionJson: unknown;
  descriptionHtml: string;
  problemStatement: string;
  technicalChallenges: string;
  architectureNotes: string;
  databaseDesignNotes: string;
  authenticationNotes: string;
  cachingNotes: string;
  scalingNotes: string;
  interestingDecisions: string;
  testingNotes: string;
  deploymentNotes: string;
  lessonsLearned: string;
  futureImprovements: string;
};

function toFormState(project: OwnerProjectData): FormState {
  return {
    descriptionJson: project.descriptionJson ?? null,
    descriptionHtml: project.descriptionHtml ?? "",
    problemStatement: project.problemStatement ?? "",
    technicalChallenges: project.technicalChallenges ?? "",
    architectureNotes: project.architectureNotes ?? "",
    databaseDesignNotes: project.databaseDesignNotes ?? "",
    authenticationNotes: project.authenticationNotes ?? "",
    cachingNotes: project.cachingNotes ?? "",
    scalingNotes: project.scalingNotes ?? "",
    interestingDecisions: project.interestingDecisions ?? "",
    testingNotes: project.testingNotes ?? "",
    deploymentNotes: project.deploymentNotes ?? "",
    lessonsLearned: project.lessonsLearned ?? "",
    futureImprovements: project.futureImprovements ?? "",
  };
}

export function TechnicalStep({
  project,
  onSaved,
  onNext,
  onPrev,
}: {
  project: OwnerProjectData;
  onSaved: (project: OwnerProjectData) => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => toFormState(project));

  async function persist(value: FormState) {
    const updated = await apiPatch<OwnerProjectData>(`/api/v1/projects/${project.id}`, {
      ...value,
      problemStatement: value.problemStatement || null,
      technicalChallenges: value.technicalChallenges || null,
      architectureNotes: value.architectureNotes || null,
      databaseDesignNotes: value.databaseDesignNotes || null,
      authenticationNotes: value.authenticationNotes || null,
      cachingNotes: value.cachingNotes || null,
      scalingNotes: value.scalingNotes || null,
      interestingDecisions: value.interestingDecisions || null,
      testingNotes: value.testingNotes || null,
      deploymentNotes: value.deploymentNotes || null,
      lessonsLearned: value.lessonsLearned || null,
      futureImprovements: value.futureImprovements || null,
    });
    onSaved(updated);
  }

  const { status, flushNow } = useAutosave(form, persist);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleNext() {
    await flushNow();
    onNext();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-text">Technical</h2>
        <SaveStatusBadge status={status} />
      </div>

      <StepSection title="Project story" description="Rich text — headings, code, tables, lists, quotes, images.">
        <RichTextEditor
          content={form.descriptionJson}
          onChange={(value: RichTextValue) => {
            update("descriptionJson", value.json);
            update("descriptionHtml", value.html);
          }}
        />
      </StepSection>

      <StepSection title="Problem statement" description="Why did this project exist?">
        <Textarea rows={3} value={form.problemStatement} onChange={(e) => update("problemStatement", e.target.value)} />
      </StepSection>

      <StepSection title="Technical challenges">
        <Textarea rows={3} value={form.technicalChallenges} onChange={(e) => update("technicalChallenges", e.target.value)} />
      </StepSection>

      <StepSection title="Architecture, data & scaling" className="grid grid-cols-1 gap-4">
        <Field label="Architecture">
          <Textarea rows={3} value={form.architectureNotes} onChange={(e) => update("architectureNotes", e.target.value)} />
        </Field>
        <Field label="Database design">
          <Textarea rows={3} value={form.databaseDesignNotes} onChange={(e) => update("databaseDesignNotes", e.target.value)} />
        </Field>
        <Field label="Authentication">
          <Textarea rows={2} value={form.authenticationNotes} onChange={(e) => update("authenticationNotes", e.target.value)} />
        </Field>
        <Field label="Caching">
          <Textarea rows={2} value={form.cachingNotes} onChange={(e) => update("cachingNotes", e.target.value)} />
        </Field>
        <Field label="Scaling">
          <Textarea rows={2} value={form.scalingNotes} onChange={(e) => update("scalingNotes", e.target.value)} />
        </Field>
      </StepSection>

      <StepSection title="Process" className="grid grid-cols-1 gap-4">
        <Field label="Interesting decisions">
          <Textarea rows={3} value={form.interestingDecisions} onChange={(e) => update("interestingDecisions", e.target.value)} />
        </Field>
        <Field label="Testing">
          <Textarea rows={2} value={form.testingNotes} onChange={(e) => update("testingNotes", e.target.value)} />
        </Field>
        <Field label="Deployment">
          <Textarea rows={2} value={form.deploymentNotes} onChange={(e) => update("deploymentNotes", e.target.value)} />
        </Field>
        <Field label="Lessons learned">
          <Textarea rows={3} value={form.lessonsLearned} onChange={(e) => update("lessonsLearned", e.target.value)} />
        </Field>
        <Field label="Future improvements">
          <Textarea rows={3} value={form.futureImprovements} onChange={(e) => update("futureImprovements", e.target.value)} />
        </Field>
      </StepSection>

      <StepFooter onPrev={onPrev} onNext={handleNext} />
    </div>
  );
}
