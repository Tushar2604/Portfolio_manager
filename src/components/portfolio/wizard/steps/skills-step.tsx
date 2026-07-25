"use client";

import { useState } from "react";
import type { Achievement, AchievementType, FeaturedFeature, FeaturedFeatureType, ProjectMilestone, Skill, Technology } from "@prisma/client";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TagMultiSelect, type TagOption } from "@/components/ui/tag-multi-select";
import { useToast } from "@/components/ui/toast";
import { apiPut } from "@/lib/api-client";
import { ACHIEVEMENT_TYPE_META, FEATURED_FEATURE_META } from "@/lib/constants";
import { StepFooter, StepSection } from "@/components/portfolio/wizard/wizard-ui";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

const FEATURE_TYPES: FeaturedFeatureType[] = ["MOST_CHALLENGING", "MOST_INNOVATIVE", "FAVORITE"];

type FeatureForm = Record<FeaturedFeatureType, { title: string; description: string }>;

function toFeatureForm(features: FeaturedFeature[]): FeatureForm {
  const base: FeatureForm = {
    MOST_CHALLENGING: { title: "", description: "" },
    MOST_INNOVATIVE: { title: "", description: "" },
    FAVORITE: { title: "", description: "" },
  };
  for (const f of features) base[f.type] = { title: f.title, description: f.description ?? "" };
  return base;
}

type AchievementRow = { type: AchievementType; title: string; issuer: string; achievedAt: string; url: string; description: string };
type MilestoneRow = { title: string; date: string; description: string };

export function SkillsStep({
  project,
  skillOptions,
  technologyOptions,
  onSaved,
  onNext,
  onPrev,
}: {
  project: OwnerProjectData;
  skillOptions: TagOption[];
  technologyOptions: TagOption[];
  onSaved: (project: OwnerProjectData) => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const { push } = useToast();
  const [skillIds, setSkillIds] = useState<string[]>((project.skills as Skill[]).map((s) => s.id));
  const [technologyIds, setTechnologyIds] = useState<string[]>((project.technologies as Technology[]).map((t) => t.id));
  const [features, setFeatures] = useState<FeatureForm>(() => toFeatureForm(project.featuredFeatures as FeaturedFeature[]));

  const [achievements, setAchievements] = useState<AchievementRow[]>(
    (project.achievements as Achievement[]).map((a) => ({
      type: a.type,
      title: a.title,
      issuer: a.issuer ?? "",
      achievedAt: a.achievedAt ? new Date(a.achievedAt).toISOString().slice(0, 10) : "",
      url: a.url ?? "",
      description: a.description ?? "",
    })),
  );
  const [newAchievement, setNewAchievement] = useState<AchievementRow>({ type: "AWARD", title: "", issuer: "", achievedAt: "", url: "", description: "" });

  const [milestones, setMilestones] = useState<MilestoneRow[]>(
    (project.milestones as ProjectMilestone[]).map((m) => ({ title: m.title, date: new Date(m.date).toISOString().slice(0, 10), description: m.description ?? "" })),
  );
  const [newMilestone, setNewMilestone] = useState<MilestoneRow>({ title: "", date: "", description: "" });

  const [saving, setSaving] = useState(false);

  function addAchievement() {
    if (!newAchievement.title.trim()) return;
    setAchievements((prev) => [...prev, newAchievement]);
    setNewAchievement({ type: "AWARD", title: "", issuer: "", achievedAt: "", url: "", description: "" });
  }

  function addMilestone() {
    if (!newMilestone.title.trim() || !newMilestone.date) return;
    setMilestones((prev) => [...prev, newMilestone]);
    setNewMilestone({ title: "", date: "", description: "" });
  }

  async function handleSave(advance: boolean) {
    setSaving(true);
    try {
      const featuredFeaturesPayload = FEATURE_TYPES.filter((t) => features[t].title.trim()).map((t) => ({
        type: t,
        title: features[t].title.trim(),
        description: features[t].description.trim() || null,
      }));

      const [, , updated] = await Promise.all([
        apiPut(`/api/v1/projects/${project.id}/skills`, { skillIds }),
        apiPut(`/api/v1/projects/${project.id}/technologies`, { technologyIds }),
        apiPut<OwnerProjectData>(`/api/v1/projects/${project.id}/featured-features`, { featuredFeatures: featuredFeaturesPayload }),
        apiPut(`/api/v1/projects/${project.id}/achievements`, {
          achievements: achievements.map((a) => ({ ...a, issuer: a.issuer || null, achievedAt: a.achievedAt || null, url: a.url || null, description: a.description || null })),
        }),
        apiPut(`/api/v1/projects/${project.id}/milestones`, {
          milestones: milestones.map((m) => ({ ...m, description: m.description || null })),
        }),
      ]);
      onSaved(updated);
      if (advance) onNext();
    } catch {
      push({ title: "Couldn't save this step", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-[16px] font-semibold text-text">Skills & Credibility</h2>

      <StepSection title="Technologies" description="Frameworks, languages, cloud, databases, tools used.">
        <TagMultiSelect options={technologyOptions} value={technologyIds} onChange={setTechnologyIds} placeholder="Search technologies…" />
      </StepSection>

      <StepSection title="Skills" description="What this project demonstrates about your abilities.">
        <TagMultiSelect options={skillOptions} value={skillIds} onChange={setSkillIds} placeholder="Search skills…" />
      </StepSection>

      <StepSection title="Featured features" description="Optional — highlight up to three standout parts of this project.">
        {FEATURE_TYPES.map((type) => (
          <div key={type} className="flex flex-col gap-2 rounded-md border border-border p-3">
            <p className="text-[12.5px] font-medium text-text">{FEATURED_FEATURE_META[type].label}</p>
            <Input
              value={features[type].title}
              onChange={(e) => setFeatures((prev) => ({ ...prev, [type]: { ...prev[type], title: e.target.value } }))}
              placeholder="Feature title"
              maxLength={120}
            />
            <Textarea
              rows={2}
              value={features[type].description}
              onChange={(e) => setFeatures((prev) => ({ ...prev, [type]: { ...prev[type], description: e.target.value } }))}
              placeholder="Why it stands out"
              maxLength={600}
            />
          </div>
        ))}
      </StepSection>

      <StepSection title="Achievements" description="Awards, hackathons, open source recognition, research, patents, publications.">
        {achievements.length > 0 && (
          <div className="flex flex-col gap-2">
            {achievements.map((a, i) => (
              <div key={i} className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-text">
                    {a.title} <span className="text-text-tertiary">— {ACHIEVEMENT_TYPE_META[a.type].label}</span>
                  </p>
                  {(a.issuer || a.achievedAt) && (
                    <p className="text-[12px] text-text-tertiary">
                      {a.issuer}
                      {a.issuer && a.achievedAt ? " · " : ""}
                      {a.achievedAt}
                    </p>
                  )}
                </div>
                <button onClick={() => setAchievements((prev) => prev.filter((_, idx) => idx !== i))} className="text-text-tertiary transition-fast hover:text-danger" aria-label="Remove">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-2 rounded-md border border-dashed border-border p-3 sm:grid-cols-2">
          <Select value={newAchievement.type} onChange={(e) => setNewAchievement((p) => ({ ...p, type: e.target.value as AchievementType }))}>
            {Object.entries(ACHIEVEMENT_TYPE_META).map(([key, meta]) => (
              <option key={key} value={key}>
                {meta.label}
              </option>
            ))}
          </Select>
          <Input placeholder="Title" value={newAchievement.title} onChange={(e) => setNewAchievement((p) => ({ ...p, title: e.target.value }))} />
          <Input placeholder="Issuer (optional)" value={newAchievement.issuer} onChange={(e) => setNewAchievement((p) => ({ ...p, issuer: e.target.value }))} />
          <Input type="date" value={newAchievement.achievedAt} onChange={(e) => setNewAchievement((p) => ({ ...p, achievedAt: e.target.value }))} />
          <Input placeholder="URL (optional)" className="sm:col-span-2" value={newAchievement.url} onChange={(e) => setNewAchievement((p) => ({ ...p, url: e.target.value }))} />
          <Button variant="secondary" type="button" onClick={addAchievement} className="sm:col-span-2">
            <Plus className="size-3.5" />
            Add achievement
          </Button>
        </div>
      </StepSection>

      <StepSection title="Timeline milestones" description="Optional — key dates shown on the project timeline.">
        {milestones.length > 0 && (
          <div className="flex flex-col gap-2">
            {milestones.map((m, i) => (
              <div key={i} className="flex items-start justify-between gap-3 rounded-md border border-border px-3 py-2">
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-text">{m.title}</p>
                  <p className="text-[12px] text-text-tertiary">{m.date}</p>
                </div>
                <button onClick={() => setMilestones((prev) => prev.filter((_, idx) => idx !== i))} className="text-text-tertiary transition-fast hover:text-danger" aria-label="Remove">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-2 rounded-md border border-dashed border-border p-3 sm:grid-cols-2">
          <Input placeholder="Milestone title" value={newMilestone.title} onChange={(e) => setNewMilestone((p) => ({ ...p, title: e.target.value }))} />
          <Input type="date" value={newMilestone.date} onChange={(e) => setNewMilestone((p) => ({ ...p, date: e.target.value }))} />
          <Textarea
            className="sm:col-span-2"
            rows={2}
            placeholder="Description (optional)"
            value={newMilestone.description}
            onChange={(e) => setNewMilestone((p) => ({ ...p, description: e.target.value }))}
          />
          <Button variant="secondary" type="button" onClick={addMilestone} className="sm:col-span-2">
            <Plus className="size-3.5" />
            Add milestone
          </Button>
        </div>
      </StepSection>

      {(skillIds.length === 0 || technologyIds.length === 0) && (
        <p className="text-[12px] text-text-tertiary">Add at least one technology and one skill to publish this project.</p>
      )}

      <StepFooter onPrev={onPrev} onNext={() => handleSave(true)} nextLoading={saving} />
    </div>
  );
}
