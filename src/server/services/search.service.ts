import type { z } from "zod";
import { searchProjects } from "@/server/repositories/project.repository";
import { toProjectCardDTO } from "@/server/dto/project.serializers";
import { paginationMeta } from "@/server/http";
import type { searchQuerySchema } from "@/server/dto/project.schemas";

export async function runProjectSearch(query: z.infer<typeof searchQuerySchema>) {
  const { items, total } = await searchProjects(
    {
      q: query.q,
      category: query.category,
      difficulty: query.difficulty,
      technologySlugs: query.technology,
      skillSlugs: query.skill,
      language: query.language,
      database: query.database,
      cloud: query.cloud,
      framework: query.framework,
      ai: query.ai,
      openSource: query.openSource,
    },
    query.sort,
    query.page,
    query.pageSize,
  );

  return {
    items: items.map(toProjectCardDTO),
    meta: paginationMeta(query.page, query.pageSize, total),
  };
}
