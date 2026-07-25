"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";

const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "popular", label: "Most viewed" },
  { value: "difficulty", label: "Difficulty" },
  { value: "oldest", label: "Oldest" },
];

export function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <Select
      className="w-44"
      value={searchParams.get("sort") ?? "recent"}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", e.target.value);
        params.delete("page");
        router.push(`/search?${params.toString()}`);
      }}
    >
      {SORT_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}
