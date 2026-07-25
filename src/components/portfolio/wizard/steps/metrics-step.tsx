"use client";

import { useState } from "react";
import type { GithubVisibility, MetricKey, ProjectGithub, ProjectMetric } from "@prisma/client";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { apiPut } from "@/lib/api-client";
import { METRIC_META } from "@/lib/constants";
import { StepFooter, StepSection } from "@/components/portfolio/wizard/wizard-ui";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

type MetricRow = { key: MetricKey; value: string };

type GithubForm = {
  repoUrl: string;
  githubUsername: string;
  visibility: GithubVisibility;
  primaryLanguage: string;
  starsCount: string;
  forksCount: string;
  commitCount: string;
  contributorsCount: string;
  lastCommitAt: string;
};

const EMPTY_GITHUB: GithubForm = {
  repoUrl: "",
  githubUsername: "",
  visibility: "PUBLIC",
  primaryLanguage: "",
  starsCount: "",
  forksCount: "",
  commitCount: "",
  contributorsCount: "",
  lastCommitAt: "",
};

function toGithubForm(github: ProjectGithub | null): GithubForm {
  if (!github) return EMPTY_GITHUB;
  return {
    repoUrl: github.repoUrl,
    githubUsername: github.githubUsername,
    visibility: github.visibility,
    primaryLanguage: github.primaryLanguage ?? "",
    starsCount: github.starsCount?.toString() ?? "",
    forksCount: github.forksCount?.toString() ?? "",
    commitCount: github.commitCount?.toString() ?? "",
    contributorsCount: github.contributorsCount?.toString() ?? "",
    lastCommitAt: github.lastCommitAt ? new Date(github.lastCommitAt).toISOString().slice(0, 10) : "",
  };
}

export function MetricsStep({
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
  const { push } = useToast();
  const [metrics, setMetrics] = useState<MetricRow[]>(() => (project.metrics as ProjectMetric[]).map((m) => ({ key: m.key, value: m.value })));
  const [newKey, setNewKey] = useState<MetricKey | "">("");
  const [newValue, setNewValue] = useState("");
  const [github, setGithub] = useState<GithubForm>(() => toGithubForm(project.github as ProjectGithub | null));
  const [hasGithub, setHasGithub] = useState(Boolean(project.github));
  const [saving, setSaving] = useState(false);

  const availableKeys = (Object.keys(METRIC_META) as MetricKey[]).filter((k) => !metrics.some((m) => m.key === k));

  function addMetric() {
    if (!newKey || !newValue.trim()) return;
    setMetrics((prev) => [...prev, { key: newKey as MetricKey, value: newValue.trim() }]);
    setNewKey("");
    setNewValue("");
  }

  function removeMetric(key: MetricKey) {
    setMetrics((prev) => prev.filter((m) => m.key !== key));
  }

  function updateGithub<K extends keyof GithubForm>(key: K, value: GithubForm[K]) {
    setGithub((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave(advance: boolean) {
    setSaving(true);
    try {
      const [updated] = await Promise.all([
        apiPut<OwnerProjectData>(`/api/v1/projects/${project.id}/metrics`, { metrics }),
        apiPut<OwnerProjectData>(
          `/api/v1/projects/${project.id}/github`,
          hasGithub && github.repoUrl && github.githubUsername
            ? {
                repoUrl: github.repoUrl,
                githubUsername: github.githubUsername,
                visibility: github.visibility,
                primaryLanguage: github.primaryLanguage || null,
                starsCount: github.starsCount ? Number(github.starsCount) : null,
                forksCount: github.forksCount ? Number(github.forksCount) : null,
                commitCount: github.commitCount ? Number(github.commitCount) : null,
                contributorsCount: github.contributorsCount ? Number(github.contributorsCount) : null,
                lastCommitAt: github.lastCommitAt || null,
              }
            : null,
        ),
      ]);
      onSaved(updated);
      if (advance) onNext();
    } catch {
      push({ title: "Couldn't save metrics", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-[16px] font-semibold text-text">Metrics</h2>

      <StepSection title="Traction metrics" description="Optional — real numbers make a project credible.">
        {metrics.length > 0 && (
          <div className="flex flex-col divide-y divide-border rounded-md border border-border">
            {metrics.map((m) => (
              <div key={m.key} className="flex items-center justify-between px-3 py-2">
                <span className="text-[13px] text-text">{METRIC_META[m.key].label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] font-medium tabular-nums text-text-secondary">
                    {m.value}
                    {METRIC_META[m.key].unit ? ` ${METRIC_META[m.key].unit}` : ""}
                  </span>
                  <button onClick={() => removeMetric(m.key)} className="text-text-tertiary transition-fast hover:text-danger" aria-label="Remove metric">
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {availableKeys.length > 0 && (
          <div className="flex items-end gap-2">
            <Field label="Metric" className="w-56">
              <Select value={newKey} onChange={(e) => setNewKey(e.target.value as MetricKey)}>
                <option value="">Select metric</option>
                {availableKeys.map((k) => (
                  <option key={k} value={k}>
                    {METRIC_META[k].label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Value" className="flex-1">
              <Input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder={newKey ? METRIC_META[newKey as MetricKey].placeholder : ""} />
            </Field>
            <Button variant="secondary" onClick={addMetric} type="button">
              <Plus className="size-3.5" />
              Add
            </Button>
          </div>
        )}
      </StepSection>

      <StepSection title="GitHub" description="Stored as you enter it — we don't fetch live stats automatically.">
        <label className="flex items-center gap-2 text-[13px] text-text-secondary">
          <input type="checkbox" checked={hasGithub} onChange={(e) => setHasGithub(e.target.checked)} className="size-3.5 rounded-sm border-border accent-accent" />
          This project has a GitHub repository
        </label>
        {hasGithub && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Repository URL" required>
              <Input value={github.repoUrl} onChange={(e) => updateGithub("repoUrl", e.target.value)} placeholder="https://github.com/you/project" />
            </Field>
            <Field label="GitHub username" required>
              <Input value={github.githubUsername} onChange={(e) => updateGithub("githubUsername", e.target.value)} />
            </Field>
            <Field label="Visibility">
              <Select value={github.visibility} onChange={(e) => updateGithub("visibility", e.target.value as GithubVisibility)}>
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
              </Select>
            </Field>
            <Field label="Primary language">
              <Input value={github.primaryLanguage} onChange={(e) => updateGithub("primaryLanguage", e.target.value)} placeholder="e.g. TypeScript" />
            </Field>
            <Field label="Stars">
              <Input type="number" min={0} value={github.starsCount} onChange={(e) => updateGithub("starsCount", e.target.value)} />
            </Field>
            <Field label="Forks">
              <Input type="number" min={0} value={github.forksCount} onChange={(e) => updateGithub("forksCount", e.target.value)} />
            </Field>
            <Field label="Commits">
              <Input type="number" min={0} value={github.commitCount} onChange={(e) => updateGithub("commitCount", e.target.value)} />
            </Field>
            <Field label="Contributors">
              <Input type="number" min={0} value={github.contributorsCount} onChange={(e) => updateGithub("contributorsCount", e.target.value)} />
            </Field>
            <Field label="Last commit">
              <Input type="date" value={github.lastCommitAt} onChange={(e) => updateGithub("lastCommitAt", e.target.value)} />
            </Field>
          </div>
        )}
      </StepSection>

      <StepFooter onPrev={onPrev} onNext={() => handleSave(true)} nextLoading={saving} />
    </div>
  );
}
