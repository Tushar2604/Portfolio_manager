import { NotFoundError } from "@/server/errors";
import { prisma } from "@/server/db";
import { projectCardInclude } from "@/server/repositories/project.repository";
import { toProjectCardDTO } from "@/server/dto/project.serializers";

export async function getPublicPortfolio(username: string) {
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) throw new NotFoundError("Portfolio not found");

  const projects = await prisma.project.findMany({
    where: { ownerId: user.id, published: true },
    include: projectCardInclude,
    orderBy: [{ publishedAt: "desc" }],
  });

  const skillCounts = new Map<string, { id: string; name: string; category: string; count: number }>();
  for (const project of projects) {
    for (const link of project.skills) {
      const existing = skillCounts.get(link.skill.id);
      if (existing) existing.count += 1;
      else skillCounts.set(link.skill.id, { id: link.skill.id, name: link.skill.name, category: link.skill.category, count: 1 });
    }
  }

  const achievements = await prisma.achievement.findMany({
    where: { project: { ownerId: user.id, published: true } },
    include: { project: { select: { title: true, slug: true } } },
    orderBy: { achievedAt: "desc" },
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      headline: user.headline,
      bio: user.bio,
      location: user.location,
      avatarUrl: user.avatarUrl,
    },
    stats: {
      publishedProjects: projects.length,
      totalViews: projects.reduce((sum, p) => sum + p.viewCount, 0),
    },
    projects: projects.map(toProjectCardDTO),
    topSkills: Array.from(skillCounts.values()).sort((a, b) => b.count - a.count),
    achievements,
  };
}
