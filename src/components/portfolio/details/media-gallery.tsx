"use client";

import { useState } from "react";
import Image from "next/image";
import type { Media } from "@prisma/client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Modal } from "@/components/ui/modal";

export function MediaGallery({ items }: { items: Media[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  if (items.length === 0) return null;
  const sorted = [...items].sort((a, b) => a.order - b.order);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gallery</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {sorted.map((item, i) => (
            <button
              key={item.id}
              onClick={() => setActiveIndex(i)}
              className="relative aspect-video overflow-hidden rounded-md border border-border bg-bg-subtle transition-fast hover:opacity-90"
            >
              <Image src={item.thumbnailUrl ?? item.url} alt={item.altText ?? "Project screenshot"} fill sizes="240px" className="object-cover" />
            </button>
          ))}
        </div>
      </CardContent>

      <Modal open={activeIndex !== null} onClose={() => setActiveIndex(null)} className="max-w-3xl">
        {activeIndex !== null && (
          <div className="flex flex-col gap-3">
            <div className="relative aspect-video w-full overflow-hidden rounded-md bg-bg-subtle">
              <Image src={sorted[activeIndex].url} alt={sorted[activeIndex].altText ?? "Project screenshot"} fill sizes="720px" className="object-contain" />
            </div>
            <div className="flex items-center justify-between">
              <button
                onClick={() => setActiveIndex((i) => (i !== null ? (i - 1 + sorted.length) % sorted.length : 0))}
                className="flex items-center gap-1 text-[12.5px] font-medium text-text-secondary hover:text-text"
              >
                <ChevronLeft className="size-4" />
                Previous
              </button>
              {sorted[activeIndex].caption && <p className="text-[12.5px] text-text-tertiary">{sorted[activeIndex].caption}</p>}
              <button
                onClick={() => setActiveIndex((i) => (i !== null ? (i + 1) % sorted.length : 0))}
                className="flex items-center gap-1 text-[12.5px] font-medium text-text-secondary hover:text-text"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </Card>
  );
}
