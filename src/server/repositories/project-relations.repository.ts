import type { AchievementType, FeaturedFeatureType, MetricKey } from "@prisma/client";
import { prisma } from "@/server/db";

/**
 * Each of these follows a "replace the full set for this project" pattern —
 * the wizard steps submit the complete current list for that step, so a
 * delete-then-recreate inside a transaction is simpler and safer than a diff.
 */

export async function replaceProjectTechnologies(projectId: string, technologyIds: string[]) {
  await prisma.$transaction([
    prisma.projectTechnology.deleteMany({ where: { projectId } }),
    ...(technologyIds.length
      ? [prisma.projectTechnology.createMany({ data: technologyIds.map((technologyId) => ({ projectId, technologyId })) })]
      : []),
  ]);
}

export async function replaceProjectSkills(projectId: string, skillIds: string[]) {
  await prisma.$transaction([
    prisma.projectSkill.deleteMany({ where: { projectId } }),
    ...(skillIds.length ? [prisma.projectSkill.createMany({ data: skillIds.map((skillId) => ({ projectId, skillId })) })] : []),
  ]);
}

export type MetricInput = { key: MetricKey; value: string };

export async function replaceProjectMetrics(projectId: string, metrics: MetricInput[]) {
  await prisma.$transaction([
    prisma.projectMetric.deleteMany({ where: { projectId } }),
    ...(metrics.length
      ? [prisma.projectMetric.createMany({ data: metrics.map((m, i) => ({ projectId, key: m.key, value: m.value, order: i })) })]
      : []),
  ]);
}

export type GithubInput = {
  repoUrl: string;
  githubUsername: string;
  visibility: "PUBLIC" | "PRIVATE";
  primaryLanguage?: string | null;
  starsCount?: number | null;
  forksCount?: number | null;
  commitCount?: number | null;
  contributorsCount?: number | null;
  lastCommitAt?: Date | null;
};

export async function upsertProjectGithub(projectId: string, data: GithubInput | null) {
  if (!data) {
    await prisma.projectGithub.deleteMany({ where: { projectId } });
    return;
  }
  await prisma.projectGithub.upsert({
    where: { projectId },
    create: { projectId, ...data },
    update: { ...data },
  });
}

export type FeaturedFeatureInput = { type: FeaturedFeatureType; title: string; description?: string | null };

export async function replaceFeaturedFeatures(projectId: string, features: FeaturedFeatureInput[]) {
  await prisma.$transaction([
    prisma.featuredFeature.deleteMany({ where: { projectId } }),
    ...(features.length
      ? [
          prisma.featuredFeature.createMany({
            data: features.map((f, i) => ({ projectId, type: f.type, title: f.title, description: f.description, order: i })),
          }),
        ]
      : []),
  ]);
}

export type AchievementInput = {
  type: AchievementType;
  title: string;
  issuer?: string | null;
  achievedAt?: Date | null;
  url?: string | null;
  description?: string | null;
};

export async function replaceAchievements(projectId: string, achievements: AchievementInput[]) {
  await prisma.$transaction([
    prisma.achievement.deleteMany({ where: { projectId } }),
    ...(achievements.length
      ? [
          prisma.achievement.createMany({
            data: achievements.map((a, i) => ({ projectId, ...a, order: i })),
          }),
        ]
      : []),
  ]);
}

export type MilestoneInput = { title: string; date: Date; description?: string | null };

export async function replaceMilestones(projectId: string, milestones: MilestoneInput[]) {
  await prisma.$transaction([
    prisma.projectMilestone.deleteMany({ where: { projectId } }),
    ...(milestones.length
      ? [
          prisma.projectMilestone.createMany({
            data: milestones.map((m, i) => ({ projectId, ...m, order: i })),
          }),
        ]
      : []),
  ]);
}
