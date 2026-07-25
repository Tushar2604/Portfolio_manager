import { randomBytes } from "crypto";
import type { ProjectStatus } from "@prisma/client";
import { slugify } from "@/lib/utils";
import { NotFoundError, ValidationError } from "@/server/errors";
import { requireOwner } from "@/server/auth";
import {
  createProject,
  deleteProject as deleteProjectRow,
  findProjectById,
  findProjectBySlug,
  findProjectOwnership,
  listProjectsByOwner,
  updateProject,
  type ProjectFull,
} from "@/server/repositories/project.repository";
import { prisma } from "@/server/db";
import { deleteProjectMediaDir } from "@/server/media/storage";
import type { z } from "zod";
import type { createProjectSchema, updateProjectSchema } from "@/server/dto/project.schemas";
import {
  replaceAchievements,
  replaceFeaturedFeatures,
  replaceMilestones,
  replaceProjectMetrics,
  replaceProjectSkills,
  replaceProjectTechnologies,
  upsertProjectGithub,
  type AchievementInput,
  type FeaturedFeatureInput,
  type GithubInput,
  type MetricInput,
  type MilestoneInput,
} from "@/server/repositories/project-relations.repository";

async function generateUniqueSlug(title: string): Promise<string> {
  const base = slugify(title) || "project";
  let candidate = base;
  let attempt = 0;
  while (await prisma.project.findUnique({ where: { slug: candidate }, select: { id: true } })) {
    attempt += 1;
    candidate = `${base}-${randomBytes(3).toString("hex")}`;
    if (attempt > 5) break;
  }
  return candidate;
}

export async function createDraftProject(ownerId: string, input: z.infer<typeof createProjectSchema>): Promise<ProjectFull> {
  const slug = await generateUniqueSlug(input.title);
  return createProject(ownerId, { ...input, slug, descriptionJson: input.descriptionJson ?? undefined });
}

export async function getOwnedProject(userId: string, projectId: string): Promise<ProjectFull> {
  const ownership = await findProjectOwnership(projectId);
  if (!ownership) throw new NotFoundError("Project not found");
  requireOwner(ownership.ownerId, userId);
  const project = await findProjectById(projectId);
  if (!project) throw new NotFoundError("Project not found");
  return project;
}

export async function updateProjectGeneral(userId: string, projectId: string, input: z.infer<typeof updateProjectSchema>) {
  await getOwnedProject(userId, projectId);
  return updateProject(projectId, { ...input, descriptionJson: input.descriptionJson ?? undefined });
}

export async function updateProjectTechnologies(userId: string, projectId: string, technologyIds: string[]) {
  await getOwnedProject(userId, projectId);
  await replaceProjectTechnologies(projectId, technologyIds);
  return findProjectById(projectId);
}

export async function updateProjectSkills(userId: string, projectId: string, skillIds: string[]) {
  await getOwnedProject(userId, projectId);
  await replaceProjectSkills(projectId, skillIds);
  return findProjectById(projectId);
}

export async function updateProjectMetrics(userId: string, projectId: string, metrics: MetricInput[]) {
  await getOwnedProject(userId, projectId);
  await replaceProjectMetrics(projectId, metrics);
  return findProjectById(projectId);
}

export async function updateProjectGithub(userId: string, projectId: string, github: GithubInput | null) {
  await getOwnedProject(userId, projectId);
  await upsertProjectGithub(projectId, github);
  return findProjectById(projectId);
}

export async function updateProjectFeaturedFeatures(userId: string, projectId: string, features: FeaturedFeatureInput[]) {
  await getOwnedProject(userId, projectId);
  await replaceFeaturedFeatures(projectId, features);
  return findProjectById(projectId);
}

export async function updateProjectAchievements(userId: string, projectId: string, achievements: AchievementInput[]) {
  await getOwnedProject(userId, projectId);
  await replaceAchievements(projectId, achievements);
  return findProjectById(projectId);
}

export async function updateProjectMilestones(userId: string, projectId: string, milestones: MilestoneInput[]) {
  await getOwnedProject(userId, projectId);
  await replaceMilestones(projectId, milestones);
  return findProjectById(projectId);
}

export async function removeProject(userId: string, projectId: string) {
  await getOwnedProject(userId, projectId);
  await deleteProjectRow(projectId);
  await deleteProjectMediaDir(projectId);
}

export async function listOwnerProjects(userId: string, filter?: { status?: ProjectStatus; published?: boolean }) {
  return listProjectsByOwner(userId, filter);
}

function assertPublishReady(project: ProjectFull) {
  const missing: string[] = [];
  if (!project.title?.trim()) missing.push("Title");
  if (!project.tagline?.trim()) missing.push("Tagline");
  if (!project.summary?.trim()) missing.push("One-sentence summary");
  if (!project.category) missing.push("Category");
  if (!project.difficulty) missing.push("Difficulty");
  if (!project.coverMediaId) missing.push("Cover image");
  if (project.technologies.length === 0) missing.push("At least one technology");
  if (project.skills.length === 0) missing.push("At least one skill");
  if (missing.length) {
    throw new ValidationError("Add the required fields before publishing this project", { missing });
  }
}

export async function publishProject(userId: string, projectId: string): Promise<ProjectFull> {
  const project = await getOwnedProject(userId, projectId);
  assertPublishReady(project);
  const status: ProjectStatus = project.status === "IDEA" ? "PROTOTYPE" : project.status;
  const updated = await updateProject(projectId, {
    published: true,
    publishedAt: project.publishedAt ?? new Date(),
    status,
  });
  return updated;
}

export async function unpublishProject(userId: string, projectId: string): Promise<ProjectFull> {
  await getOwnedProject(userId, projectId);
  return updateProject(projectId, { published: false });
}

export async function getPublicProjectBySlug(slug: string): Promise<ProjectFull> {
  const project = await findProjectBySlug(slug);
  if (!project || !project.published) throw new NotFoundError("Project not found");
  return project;
}
