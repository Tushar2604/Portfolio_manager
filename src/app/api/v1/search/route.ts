import type { NextRequest } from "next/server";
import { withApiHandler, jsonOk } from "@/server/http";
import { searchQuerySchema } from "@/server/dto/project.schemas";
import { runProjectSearch } from "@/server/services/search.service";

export const GET = withApiHandler(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const query = searchQuerySchema.parse({
    q: searchParams.get("q") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    difficulty: searchParams.get("difficulty") ?? undefined,
    technology: searchParams.getAll("technology").length ? searchParams.getAll("technology") : undefined,
    skill: searchParams.getAll("skill").length ? searchParams.getAll("skill") : undefined,
    language: searchParams.get("language") ?? undefined,
    database: searchParams.get("database") ?? undefined,
    cloud: searchParams.get("cloud") ?? undefined,
    framework: searchParams.get("framework") ?? undefined,
    ai: searchParams.get("ai") ?? undefined,
    openSource: searchParams.get("openSource") ?? undefined,
    sort: searchParams.get("sort") ?? undefined,
    page: searchParams.get("page") ?? undefined,
    pageSize: searchParams.get("pageSize") ?? undefined,
  });
  const result = await runProjectSearch(query);
  return jsonOk(result.items, result.meta);
});
