import { Prisma } from "@prisma/client";
import type { ShareChannel, UserRole } from "@prisma/client";
import { prisma } from "@/server/db";

export function findBookmark(projectId: string, userId: string) {
  return prisma.bookmark.findUnique({ where: { projectId_userId: { projectId, userId } } });
}

export function createBookmark(projectId: string, userId: string) {
  return prisma.bookmark.create({ data: { projectId, userId } });
}

export function deleteBookmark(projectId: string, userId: string) {
  return prisma.bookmark.delete({ where: { projectId_userId: { projectId, userId } } });
}

export function listBookmarksForUser(userId: string) {
  return prisma.bookmark.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        include: {
          owner: { select: { id: true, name: true, username: true, avatarUrl: true, headline: true } },
          coverMedia: true,
          technologies: { include: { technology: true } },
          skills: { include: { skill: true } },
        },
      },
    },
  });
}

export type RecordViewInput = {
  projectId: string;
  viewerUserId?: string | null;
  viewerRole?: UserRole | null;
  isRecruiterView: boolean;
  sessionId: string;
  readTimeSeconds?: number | null;
};

export function recordProjectView(input: RecordViewInput) {
  return prisma.projectView.create({ data: input });
}

export function createShare(projectId: string, channel: ShareChannel) {
  return prisma.projectShare.create({ data: { projectId, channel } });
}

export async function getProjectAnalytics(projectId: string, sinceDays: number) {
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);

  const [views, uniqueSessions, recruiterViews, bookmarkCount, shareCount, avgReadTime, dailySeries] = await Promise.all([
    prisma.projectView.count({ where: { projectId, createdAt: { gte: since } } }),
    prisma.projectView.findMany({ where: { projectId, createdAt: { gte: since } }, distinct: ["sessionId"], select: { sessionId: true } }),
    prisma.projectView.count({ where: { projectId, isRecruiterView: true, createdAt: { gte: since } } }),
    prisma.bookmark.count({ where: { projectId } }),
    prisma.projectShare.count({ where: { projectId, createdAt: { gte: since } } }),
    prisma.projectView.aggregate({ where: { projectId, createdAt: { gte: since }, readTimeSeconds: { not: null } }, _avg: { readTimeSeconds: true } }),
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day, COUNT(*)::bigint AS count
      FROM "ProjectView"
      WHERE "projectId" = ${projectId} AND "createdAt" >= ${since}
      GROUP BY day
      ORDER BY day ASC
    `,
  ]);

  return {
    views,
    uniqueVisitors: uniqueSessions.length,
    recruiterVisits: recruiterViews,
    bookmarks: bookmarkCount,
    shares: shareCount,
    avgReadTimeSeconds: avgReadTime._avg.readTimeSeconds ?? 0,
    dailySeries: dailySeries.map((d) => ({ date: d.day.toISOString().slice(0, 10), count: Number(d.count) })),
  };
}

export async function getOwnerAnalyticsOverview(ownerId: string, sinceDays: number) {
  const since = new Date(Date.now() - sinceDays * 24 * 60 * 60 * 1000);
  const projects = await prisma.project.findMany({ where: { ownerId }, select: { id: true, title: true, slug: true, published: true, viewCount: true, bookmarkCount: true } });
  const projectIds = projects.map((p) => p.id);

  if (projectIds.length === 0) {
    return { projects: [], totals: { views: 0, uniqueVisitors: 0, recruiterVisits: 0, bookmarks: 0, shares: 0, avgReadTimeSeconds: 0 }, dailySeries: [] as { date: string; count: number }[] };
  }

  const [totalViews, uniqueSessions, recruiterViews, totalBookmarks, totalShares, avgReadTime, dailySeries, perProject] = await Promise.all([
    prisma.projectView.count({ where: { projectId: { in: projectIds }, createdAt: { gte: since } } }),
    prisma.projectView.findMany({ where: { projectId: { in: projectIds }, createdAt: { gte: since } }, distinct: ["sessionId"], select: { sessionId: true } }),
    prisma.projectView.count({ where: { projectId: { in: projectIds }, isRecruiterView: true, createdAt: { gte: since } } }),
    prisma.bookmark.count({ where: { projectId: { in: projectIds } } }),
    prisma.projectShare.count({ where: { projectId: { in: projectIds }, createdAt: { gte: since } } }),
    prisma.projectView.aggregate({ where: { projectId: { in: projectIds }, createdAt: { gte: since }, readTimeSeconds: { not: null } }, _avg: { readTimeSeconds: true } }),
    prisma.$queryRaw<{ day: Date; count: bigint }[]>`
      SELECT date_trunc('day', "createdAt") AS day, COUNT(*)::bigint AS count
      FROM "ProjectView"
      WHERE "projectId" IN (${Prisma.join(projectIds)}) AND "createdAt" >= ${since}
      GROUP BY day
      ORDER BY day ASC
    `,
    prisma.projectView.groupBy({ by: ["projectId"], where: { projectId: { in: projectIds }, createdAt: { gte: since } }, _count: true }),
  ]);

  const viewsByProject = new Map(perProject.map((p) => [p.projectId, p._count]));

  return {
    projects: projects.map((p) => ({ ...p, recentViews: viewsByProject.get(p.id) ?? 0 })),
    totals: {
      views: totalViews,
      uniqueVisitors: uniqueSessions.length,
      recruiterVisits: recruiterViews,
      bookmarks: totalBookmarks,
      shares: totalShares,
      avgReadTimeSeconds: avgReadTime._avg.readTimeSeconds ?? 0,
    },
    dailySeries: dailySeries.map((d) => ({ date: d.day.toISOString().slice(0, 10), count: Number(d.count) })),
  };
}
