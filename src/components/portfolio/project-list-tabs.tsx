"use client";

import { useState } from "react";
import { Tabs } from "@/components/ui/tabs";

type FilterKey = "all" | "published" | "drafts";

export function ProjectListTabs({
  counts,
  all,
  published,
  drafts,
}: {
  counts: { all: number; published: number; drafts: number };
  all: React.ReactNode;
  published: React.ReactNode;
  drafts: React.ReactNode;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const content = filter === "published" ? published : filter === "drafts" ? drafts : all;

  return (
    <div className="flex flex-col gap-4">
      <Tabs
        value={filter}
        onChange={(key) => setFilter(key as FilterKey)}
        tabs={[
          { key: "all", label: "All", count: counts.all },
          { key: "published", label: "Published", count: counts.published },
          { key: "drafts", label: "Drafts", count: counts.drafts },
        ]}
      />
      {content}
    </div>
  );
}
