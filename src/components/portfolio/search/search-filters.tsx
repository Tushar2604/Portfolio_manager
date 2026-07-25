"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TagMultiSelect, type TagOption } from "@/components/ui/tag-multi-select";
import { Button } from "@/components/ui/button";
import { PROJECT_CATEGORIES, DIFFICULTY_META, DIFFICULTY_ORDER } from "@/lib/constants";

type Option = { id: string; slug: string; label: string; group: string; category: string };

function toSlugOptions(options: Option[], category?: string): TagOption[] {
  return options.filter((o) => !category || o.category === category).map((o) => ({ id: o.slug, label: o.label, group: o.group }));
}

export function SearchFiltersPanel({ technologyOptions, skillOptions }: { technologyOptions: Option[]; skillOptions: Option[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  const technologySlugOptions = useMemo(() => toSlugOptions(technologyOptions), [technologyOptions]);
  const skillSlugOptions = useMemo(() => toSlugOptions(skillOptions), [skillOptions]);
  const languageOptions = useMemo(() => technologyOptions.filter((o) => o.category === "LANGUAGE"), [technologyOptions]);
  const databaseOptions = useMemo(() => technologyOptions.filter((o) => o.category === "DATABASE"), [technologyOptions]);
  const cloudOptions = useMemo(() => technologyOptions.filter((o) => o.category === "CLOUD"), [technologyOptions]);
  const frameworkOptions = useMemo(() => technologyOptions.filter((o) => o.category === "FRAMEWORK"), [technologyOptions]);

  function updateParam(key: string, value: string | string[] | boolean | null) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value === null || value === "" || value === false || (Array.isArray(value) && value.length === 0)) {
      params.delete(key);
    } else if (Array.isArray(value)) {
      params.delete(key);
      value.forEach((v) => params.append(key, v));
    } else {
      params.set(key, String(value));
    }
    router.push(`/search?${params.toString()}`);
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (q !== (searchParams.get("q") ?? "")) updateParam("q", q || null);
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const activeFilterCount = Array.from(searchParams.keys()).filter((k) => !["sort", "page", "pageSize"].includes(k)).length;

  function clearAll() {
    setQ("");
    router.push("/search");
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-semibold text-text">Filters</h2>
        {activeFilterCount > 0 && (
          <button onClick={clearAll} className="flex items-center gap-1 text-[12px] font-medium text-text-tertiary hover:text-text">
            <X className="size-3" />
            Clear all
          </button>
        )}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-text-tertiary" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects…" className="pl-8" />
      </div>

      <FilterBlock label="Category">
        <Select value={searchParams.get("category") ?? ""} onChange={(e) => updateParam("category", e.target.value || null)}>
          <option value="">Any category</option>
          {PROJECT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <FilterBlock label="Difficulty">
        <Select value={searchParams.get("difficulty") ?? ""} onChange={(e) => updateParam("difficulty", e.target.value || null)}>
          <option value="">Any difficulty</option>
          {DIFFICULTY_ORDER.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_META[d].label}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <FilterBlock label="Technology">
        <TagMultiSelect
          options={technologySlugOptions}
          value={searchParams.getAll("technology")}
          onChange={(v) => updateParam("technology", v)}
          placeholder="Any technology…"
        />
      </FilterBlock>

      <FilterBlock label="Skill">
        <TagMultiSelect options={skillSlugOptions} value={searchParams.getAll("skill")} onChange={(v) => updateParam("skill", v)} placeholder="Any skill…" />
      </FilterBlock>

      <FilterBlock label="Language">
        <Select value={searchParams.get("language") ?? ""} onChange={(e) => updateParam("language", e.target.value || null)}>
          <option value="">Any language</option>
          {languageOptions.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.label}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <FilterBlock label="Framework">
        <Select value={searchParams.get("framework") ?? ""} onChange={(e) => updateParam("framework", e.target.value || null)}>
          <option value="">Any framework</option>
          {frameworkOptions.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.label}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <FilterBlock label="Database">
        <Select value={searchParams.get("database") ?? ""} onChange={(e) => updateParam("database", e.target.value || null)}>
          <option value="">Any database</option>
          {databaseOptions.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.label}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <FilterBlock label="Cloud">
        <Select value={searchParams.get("cloud") ?? ""} onChange={(e) => updateParam("cloud", e.target.value || null)}>
          <option value="">Any cloud</option>
          {cloudOptions.map((o) => (
            <option key={o.slug} value={o.slug}>
              {o.label}
            </option>
          ))}
        </Select>
      </FilterBlock>

      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <label className="flex items-center gap-2 text-[13px] text-text-secondary">
          <input
            type="checkbox"
            checked={searchParams.get("ai") === "true"}
            onChange={(e) => updateParam("ai", e.target.checked)}
            className="size-3.5 rounded-sm border-border accent-accent"
          />
          AI / ML projects
        </label>
        <label className="flex items-center gap-2 text-[13px] text-text-secondary">
          <input
            type="checkbox"
            checked={searchParams.get("openSource") === "true"}
            onChange={(e) => updateParam("openSource", e.target.checked)}
            className="size-3.5 rounded-sm border-border accent-accent"
          />
          Open source
        </label>
      </div>

      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearAll}>
          Clear all filters
        </Button>
      )}
    </div>
  );
}

function FilterBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[12px] font-medium text-text-secondary">{label}</p>
      {children}
    </div>
  );
}
