import { Prisma } from "@prisma/client";
import type { Difficulty, ProjectStatus } from "@prisma/client";
import { prisma } from "@/server/db";

export const projectFullInclude = {
  owner: true,
  coverMedia: true,
  media: { orderBy: { order: "asc" } },
  skills: { include: { skill: true } },
  technologies: { include: { technology: true } },
  metrics: { orderBy: { order: "asc" } },
  github: true,
  featuredFeatures: { orderBy: { order: "asc" } },
  achievements: { orderBy: { order: "asc" } },
  milestones: { orderBy: { date: "asc" } },
} satisfies Prisma.ProjectInclude;

export type ProjectFull = Prisma.ProjectGetPayload<{ include: typeof projectFullInclude }>;

export const projectCardInclude = {
  owner: { select: { id: true, name: true, username: true, avatarUrl: true, headline: true } },
  coverMedia: true,
  technologies: { include: { technology: true } },
  skills: { include: { skill: true } },
} satisfies Prisma.ProjectInclude;

export type ProjectCard = Prisma.ProjectGetPayload<{ include: typeof projectCardInclude }>;

export const projectOwnershipSelect = { id: true, ownerId: true, slug: true, published: true, title: true } satisfies Prisma.ProjectSelect;
export type ProjectOwnership = Prisma.ProjectGetPayload<{ select: typeof projectOwnershipSelect }>;

export function findProjectById(id: string) {
  return prisma.project.findUnique({ where: { id }, include: projectFullInclude });
}

export function findProjectBySlug(slug: string) {
  return prisma.project.findUnique({ where: { slug }, include: projectFullInclude });
}

export function findProjectOwnership(id: string): Promise<ProjectOwnership | null> {
  return prisma.project.findUnique({ where: { id }, select: projectOwnershipSelect });
}

export function createProject(ownerId: string, data: Omit<Prisma.ProjectUncheckedCreateInput, "ownerId">) {
  return prisma.project.create({ data: { ...data, ownerId }, include: projectFullInclude });
}

export function updateProject(id: string, data: Prisma.ProjectUncheckedUpdateInput) {
  return prisma.project.update({ where: { id }, data, include: projectFullInclude });
}

export function deleteProject(id: string) {
  return prisma.project.delete({ where: { id } });
}

export function setCoverMedia(id: string, coverMediaId: string | null) {
  return prisma.project.update({ where: { id }, data: { coverMediaId } });
}

export async function listProjectsByOwner(ownerId: string, filter?: { status?: ProjectStatus; published?: boolean }) {
  return prisma.project.findMany({
    where: { ownerId, ...(filter?.status ? { status: filter.status } : {}), ...(filter?.published !== undefined ? { published: filter.published } : {}) },
    include: projectCardInclude,
    orderBy: { updatedAt: "desc" },
  });
}

export async function listProjectsByOwnerFull(ownerId: string) {
  return prisma.project.findMany({
    where: { ownerId },
    include: projectFullInclude,
    orderBy: { updatedAt: "desc" },
  });
}

export type SearchFilters = {
  q?: string;
  category?: string;
  difficulty?: Difficulty;
  technologySlugs?: string[];
  skillSlugs?: string[];
  language?: string;
  database?: string;
  cloud?: string;
  framework?: string;
  ai?: boolean;
  openSource?: boolean;
  ownerUsername?: string;
};

export type SearchSort = "recent" | "popular" | "difficulty" | "oldest";

function buildSearchWhere(filters: SearchFilters, includeUnpublished = false): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = includeUnpublished ? {} : { published: true };

  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: "insensitive" } },
      { tagline: { contains: filters.q, mode: "insensitive" } },
      { summary: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.category) where.category = filters.category;
  if (filters.difficulty) where.difficulty = filters.difficulty;
  if (filters.openSource) where.roleType = "OPEN_SOURCE";
  if (filters.ownerUsername) where.owner = { username: filters.ownerUsername };

  const techSlugFilters = [filters.language, filters.database, filters.cloud, filters.framework].filter(Boolean) as string[];
  const technologyConditions: Prisma.ProjectTechnologyListRelationFilter[] = [];
  if (filters.technologySlugs?.length) {
    technologyConditions.push({ some: { technology: { slug: { in: filters.technologySlugs } } } });
  }
  for (const slug of techSlugFilters) {
    technologyConditions.push({ some: { technology: { slug } } });
  }
  if (technologyConditions.length === 1) {
    where.technologies = technologyConditions[0];
  } else if (technologyConditions.length > 1) {
    where.AND = [...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []), ...technologyConditions.map((c) => ({ technologies: c }))];
  }

  if (filters.skillSlugs?.length || filters.ai) {
    const skillConditions: Prisma.ProjectSkillListRelationFilter[] = [];
    if (filters.skillSlugs?.length) skillConditions.push({ some: { skill: { slug: { in: filters.skillSlugs } } } });
    if (filters.ai) skillConditions.push({ some: { skill: { category: { in: ["AI", "ML"] } } } });
    if (skillConditions.length === 1) {
      where.skills = skillConditions[0];
    } else {
      where.AND = [...(Array.isArray(where.AND) ? where.AND : where.AND ? [where.AND] : []), ...skillConditions.map((c) => ({ skills: c }))];
    }
  }

  return where;
}

function sortToOrderBy(sort: SearchSort): Prisma.ProjectOrderByWithRelationInput {
  switch (sort) {
    case "popular":
      return { viewCount: "desc" };
    case "difficulty":
      return { difficulty: "desc" };
    case "oldest":
      return { publishedAt: "asc" };
    case "recent":
    default:
      return { publishedAt: "desc" };
  }
}

export async function searchProjects(filters: SearchFilters, sort: SearchSort, page: number, pageSize: number) {
  const where = buildSearchWhere(filters);
  const [items, total] = await Promise.all([
    prisma.project.findMany({
      where,
      include: projectCardInclude,
      orderBy: sortToOrderBy(sort),
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.project.count({ where }),
  ]);
  return { items, total };
}

export async function countProjectsByStatus(ownerId: string) {
  const rows = await prisma.project.groupBy({ by: ["status", "published"], where: { ownerId }, _count: true });
  return rows;
}

export function incrementProjectViewCount(id: string) {
  return prisma.project.update({ where: { id }, data: { viewCount: { increment: 1 } } });
}

export function adjustBookmarkCount(id: string, delta: 1 | -1) {
  return prisma.project.update({ where: { id }, data: { bookmarkCount: { increment: delta } } });
}
