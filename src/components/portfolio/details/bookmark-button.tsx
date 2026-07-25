"use client";

import { useState } from "react";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiPost } from "@/lib/api-client";
import { cn } from "@/lib/utils";

export function BookmarkButton({ projectId, initialBookmarked }: { projectId: string; initialBookmarked: boolean }) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  async function toggle() {
    setLoading(true);
    try {
      const result = await apiPost<{ bookmarked: boolean }>(`/api/v1/projects/${projectId}/bookmark`);
      setBookmarked(result.bookmarked);
      push({ title: result.bookmarked ? "Bookmarked" : "Removed bookmark", tone: "success" });
    } catch {
      push({ title: "Couldn't update bookmark", tone: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant={bookmarked ? "primary" : "secondary"} size="md" onClick={toggle} loading={loading}>
      <Bookmark className={cn("size-3.5", bookmarked && "fill-current")} />
      {bookmarked ? "Bookmarked" : "Bookmark"}
    </Button>
  );
}
