import type { ShareChannel } from "@prisma/client";
import { NotFoundError } from "@/server/errors";
import { findProjectOwnership, adjustBookmarkCount } from "@/server/repositories/project.repository";
import { createBookmark, createShare, deleteBookmark, findBookmark, listBookmarksForUser } from "@/server/repositories/engagement.repository";

export async function toggleBookmark(userId: string, projectId: string): Promise<{ bookmarked: boolean }> {
  const project = await findProjectOwnership(projectId);
  if (!project) throw new NotFoundError("Project not found");

  const existing = await findBookmark(projectId, userId);
  if (existing) {
    await deleteBookmark(projectId, userId);
    await adjustBookmarkCount(projectId, -1);
    return { bookmarked: false };
  }
  await createBookmark(projectId, userId);
  await adjustBookmarkCount(projectId, 1);
  return { bookmarked: true };
}

export async function getUserBookmarks(userId: string) {
  return listBookmarksForUser(userId);
}

export async function recordProjectShare(projectId: string, channel: ShareChannel) {
  const project = await findProjectOwnership(projectId);
  if (!project) throw new NotFoundError("Project not found");
  await createShare(projectId, channel);
}
