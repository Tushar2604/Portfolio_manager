"use client";

import Image from "next/image";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import type { Media } from "@prisma/client";
import { cn } from "@/lib/utils";

function SortableItem({ media, onDelete }: { media: Media; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: media.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("group relative aspect-video overflow-hidden rounded-md border border-border bg-bg-subtle", isDragging && "opacity-50")}
    >
      <Image src={media.thumbnailUrl ?? media.url} alt={media.altText ?? "Gallery image"} fill sizes="200px" className="object-cover" />
      <button
        {...attributes}
        {...listeners}
        className="absolute left-1.5 top-1.5 flex size-6 items-center justify-center rounded-sm bg-black/50 text-white opacity-0 transition-fast group-hover:opacity-100"
        aria-label="Drag to reorder"
      >
        <GripVertical className="size-3.5" />
      </button>
      <button
        onClick={() => onDelete(media.id)}
        className="absolute right-1.5 top-1.5 flex size-6 items-center justify-center rounded-sm bg-black/50 text-white opacity-0 transition-fast hover:bg-danger group-hover:opacity-100"
        aria-label="Delete image"
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

export function SortableGallery({
  items,
  onReorder,
  onDelete,
}: {
  items: Media[];
  onReorder: (items: Media[]) => void;
  onDelete: (id: string) => void;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    onReorder(arrayMove(items, oldIndex, newIndex));
  }

  if (items.length === 0) return null;

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((media) => (
            <SortableItem key={media.id} media={media} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
