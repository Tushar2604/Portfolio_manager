import { SearchX } from "lucide-react";
import { searchQuerySchema } from "@/server/dto/project.schemas";
import { runProjectSearch } from "@/server/services/search.service";
import { getSkillOptions, getTechnologyOptions } from "@/server/services/taxonomy.service";
import { SearchFiltersPanel } from "@/components/portfolio/search/search-filters";
import { SortSelect } from "@/components/portfolio/search/sort-select";
import { Pagination } from "@/components/portfolio/search/pagination";
import { ProjectCard } from "@/components/portfolio/project-card";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-dynamic";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const rawParams = await searchParams;

  const query = searchQuerySchema.parse({
    q: rawParams.q,
    category: rawParams.category,
    difficulty: rawParams.difficulty,
    technology: rawParams.technology,
    skill: rawParams.skill,
    language: rawParams.language,
    database: rawParams.database,
    cloud: rawParams.cloud,
    framework: rawParams.framework,
    ai: rawParams.ai,
    openSource: rawParams.openSource,
    sort: rawParams.sort,
    page: rawParams.page,
    pageSize: rawParams.pageSize,
  });

  const [{ items, meta }, technologyOptions, skillOptions] = await Promise.all([
    runProjectSearch(query),
    getTechnologyOptions(),
    getSkillOptions(),
  ]);

  return (
    <div className="mx-auto max-w-content px-4 py-6 pb-20 sm:px-6">
      <div className="mb-6">
        <h1 className="text-[20px] font-semibold tracking-tight text-text">Search Projects</h1>
        <p className="mt-1 text-[13px] text-text-secondary">Browse published projects by technology, skill, difficulty, and more.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_minmax(0,1fr)]">
        <aside>
          <SearchFiltersPanel technologyOptions={technologyOptions} skillOptions={skillOptions} />
        </aside>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[12.5px] text-text-secondary">{meta.total} project{meta.total === 1 ? "" : "s"}</p>
            <SortSelect />
          </div>

          {items.length === 0 ? (
            <EmptyState icon={SearchX} title="No projects match these filters" description="Try removing a filter or searching a different term." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}

          <Pagination page={meta.page} totalPages={meta.totalPages} searchParams={rawParams} />
        </div>
      </div>
    </div>
  );
}
