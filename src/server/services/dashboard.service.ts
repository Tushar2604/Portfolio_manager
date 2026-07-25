import type { User } from "@prisma/client";
import { listProjectsByOwnerFull } from "@/server/repositories/project.repository";
import { getOwnerAnalyticsOverview } from "@/server/repositories/engagement.repository";
import { toProjectOwnerDTO, computeProjectCompleteness } from "@/server/dto/project.serializers";

function computeProfileCompletion(user: User, publishedCount: number): number {
  const checks = [
    Boolean(user.name?.trim()),
    Boolean(user.headline?.trim()),
    Boolean(user.bio?.trim()),
    Boolean(user.avatarUrl),
    Boolean(user.location?.trim()),
    publishedCount >= 1,
    publishedCount >= 3,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

function computePortfolioStrength(projects: Awaited<ReturnType<typeof listProjectsByOwnerFull>>, totalViews: number): number {
  const published = projects.filter((p) => p.published);
  if (published.length === 0) return 0;

  const avgCompleteness = published.reduce((sum, p) => sum + computeProjectCompleteness(p), 0) / published.length;
  const volumeScore = Math.min(100, published.length * 20);
  const distinctTech = new Set(published.flatMap((p) => p.technologies.map((t) => t.technologyId))).size;
  const diversityScore = Math.min(100, distinctTech * 5);
  const engagementScore = Math.min(100, totalViews / 5);

  const weighted = avgCompleteness * 0.5 + volumeScore * 0.2 + diversityScore * 0.15 + engagementScore * 0.15;
  return Math.round(weighted);
}

export async function getDashboardOverview(user: User) {
  const [projects, analytics] = await Promise.all([listProjectsByOwnerFull(user.id), getOwnerAnalyticsOverview(user.id, 30)]);

  const published = projects.filter((p) => p.published);
  const drafts = projects.filter((p) => !p.published);
  const totalViews = projects.reduce((sum, p) => sum + p.viewCount, 0);
  const totalBookmarks = projects.reduce((sum, p) => sum + p.bookmarkCount, 0);

  return {
    stats: {
      totalProjects: projects.length,
      drafts: drafts.length,
      published: published.length,
      totalViews,
      recruiterViews30d: analytics.totals.recruiterVisits,
      views30d: analytics.totals.views,
      bookmarks: totalBookmarks,
      avgReadTimeSeconds30d: Math.round(analytics.totals.avgReadTimeSeconds),
    },
    profileCompletion: computeProfileCompletion(user, published.length),
    portfolioStrength: computePortfolioStrength(projects, totalViews),
    projects: projects.map(toProjectOwnerDTO),
  };
}
