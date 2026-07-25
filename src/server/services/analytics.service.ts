import type { User } from "@prisma/client";
import { requireOwner } from "@/server/auth";
import { findProjectOwnership } from "@/server/repositories/project.repository";
import { getOwnerAnalyticsOverview, getProjectAnalytics, recordProjectView } from "@/server/repositories/engagement.repository";
import { incrementProjectViewCount } from "@/server/repositories/project.repository";
import { NotFoundError } from "@/server/errors";

export async function trackProjectView(
  projectId: string,
  viewer: User | null,
  input: { sessionId: string; readTimeSeconds?: number },
) {
  const project = await findProjectOwnership(projectId);
  if (!project) throw new NotFoundError("Project not found");

  const isRecruiterView = viewer?.role === "RECRUITER" || viewer?.role === "EMPLOYER";
  await recordProjectView({
    projectId,
    viewerUserId: viewer?.id ?? null,
    viewerRole: viewer?.role ?? null,
    isRecruiterView: Boolean(isRecruiterView),
    sessionId: input.sessionId,
    readTimeSeconds: input.readTimeSeconds ?? null,
  });
  await incrementProjectViewCount(projectId);
}

export async function getProjectAnalyticsForOwner(userId: string, projectId: string, sinceDays = 30) {
  const project = await findProjectOwnership(projectId);
  if (!project) throw new NotFoundError("Project not found");
  requireOwner(project.ownerId, userId);
  return getProjectAnalytics(projectId, sinceDays);
}

export async function getOwnerAnalytics(userId: string, sinceDays = 30) {
  return getOwnerAnalyticsOverview(userId, sinceDays);
}
