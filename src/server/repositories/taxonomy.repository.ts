import type { SkillCategory, TechnologyCategory } from "@prisma/client";
import { prisma } from "@/server/db";

export function listSkills(category?: SkillCategory) {
  return prisma.skill.findMany({
    where: category ? { category } : undefined,
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
}

export function listTechnologies(category?: TechnologyCategory) {
  return prisma.technology.findMany({
    where: category ? { category } : undefined,
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
}

export function findSkillsByIds(ids: string[]) {
  return prisma.skill.findMany({ where: { id: { in: ids } } });
}

export function findTechnologiesByIds(ids: string[]) {
  return prisma.technology.findMany({ where: { id: { in: ids } } });
}
