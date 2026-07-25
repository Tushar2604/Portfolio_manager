import type { Achievement, FeaturedFeature, Skill } from "@prisma/client";
import { Award, Flame, Heart, Lightbulb } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SKILL_CATEGORY_META, ACHIEVEMENT_TYPE_META, FEATURED_FEATURE_META } from "@/lib/constants";
import { formatFullDate } from "@/lib/utils";

const FEATURE_ICON = { MOST_CHALLENGING: Flame, MOST_INNOVATIVE: Lightbulb, FAVORITE: Heart } as const;

export function SkillsPanel({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;
  const groups = new Map<string, Skill[]>();
  for (const skill of skills) {
    const label = SKILL_CATEGORY_META[skill.category].label;
    groups.set(label, [...(groups.get(label) ?? []), skill]);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skills demonstrated</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3">
          {Array.from(groups.entries()).map(([group, items]) => (
            <div key={group} className="flex flex-wrap items-center gap-2">
              <span className="w-32 shrink-0 text-[11.5px] font-medium uppercase tracking-wide text-text-tertiary">{group}</span>
              <div className="flex flex-wrap gap-1.5">
                {items.map((s) => (
                  <Badge key={s.id} tone="neutral">
                    {s.name}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function FeaturedFeaturesPanel({ features }: { features: FeaturedFeature[] }) {
  if (features.length === 0) return null;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {features.map((f) => {
        const Icon = FEATURE_ICON[f.type];
        return (
          <Card key={f.id}>
            <CardContent className="pt-4">
              <div className="mb-2 flex items-center gap-1.5 text-[11.5px] font-medium text-accent">
                <Icon className="size-3.5" />
                {FEATURED_FEATURE_META[f.type].label}
              </div>
              <p className="text-[13.5px] font-semibold text-text">{f.title}</p>
              {f.description && <p className="mt-1 text-[12.5px] leading-relaxed text-text-secondary">{f.description}</p>}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function AchievementsPanel({ achievements }: { achievements: Achievement[] }) {
  if (achievements.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="size-3.5 text-text-tertiary" />
          Achievements
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col divide-y divide-border">
          {achievements.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
              <div>
                <p className="text-[13px] font-medium text-text">{a.title}</p>
                <p className="text-[12px] text-text-tertiary">
                  {a.issuer}
                  {a.issuer && a.achievedAt ? " · " : ""}
                  {a.achievedAt ? formatFullDate(a.achievedAt) : ""}
                </p>
              </div>
              <Badge tone="accent">{ACHIEVEMENT_TYPE_META[a.type].label}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
