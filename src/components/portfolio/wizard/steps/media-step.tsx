"use client";

import { useState } from "react";
import Image from "next/image";
import type { Media, MediaType } from "@prisma/client";
import { Film, ImageOff, Star, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import { MediaDropzone } from "@/components/portfolio/wizard/media-dropzone";
import { SortableGallery } from "@/components/portfolio/wizard/sortable-gallery";
import { StepFooter, StepSection } from "@/components/portfolio/wizard/wizard-ui";
import type { OwnerProjectData } from "@/components/portfolio/owner-project-card";

async function uploadFile(projectId: string, file: File, type: MediaType) {
  const form = new FormData();
  form.append("file", file);
  form.append("type", type);
  return apiPost<Media>(`/api/v1/projects/${projectId}/media`, form);
}

export function MediaStep({
  project,
  onSaved,
  onNext,
  onPrev,
}: {
  project: OwnerProjectData;
  onSaved: (project: OwnerProjectData) => void;
  onNext: () => void;
  onPrev: () => void;
}) {
  const { push } = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const [embedUrl, setEmbedUrl] = useState("");
  const [embedType, setEmbedType] = useState<"SCREEN_RECORDING" | "VIDEO_UPLOAD">("SCREEN_RECORDING");

  const media = project.media as Media[];
  const cover = media.find((m) => m.id === project.coverMediaId) ?? null;
  const gallery = media.filter((m) => m.type === "GALLERY").sort((a, b) => a.order - b.order);
  const diagram = media.find((m) => m.type === "ARCHITECTURE_DIAGRAM") ?? null;
  const demos = media.filter((m) => ["DEMO_GIF", "SCREEN_RECORDING", "VIDEO_UPLOAD"].includes(m.type));

  async function refresh() {
    const fresh = await apiGet<OwnerProjectData>(`/api/v1/projects/${project.id}`);
    onSaved(fresh);
  }

  async function handleCoverUpload(files: File[]) {
    setBusy("cover");
    try {
      await uploadFile(project.id, files[0], "COVER");
      await refresh();
      push({ title: "Cover image updated", tone: "success" });
    } catch {
      push({ title: "Couldn't upload cover image", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleDiagramUpload(files: File[]) {
    setBusy("diagram");
    try {
      if (diagram) await apiDelete(`/api/v1/projects/${project.id}/media/${diagram.id}`);
      await uploadFile(project.id, files[0], "ARCHITECTURE_DIAGRAM");
      await refresh();
      push({ title: "Architecture diagram updated", tone: "success" });
    } catch {
      push({ title: "Couldn't upload diagram", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleGalleryUpload(files: File[]) {
    setBusy("gallery");
    try {
      for (const file of files) {
        await uploadFile(project.id, file, "GALLERY");
      }
      await refresh();
      push({ title: `Added ${files.length} image${files.length > 1 ? "s" : ""}`, tone: "success" });
    } catch {
      push({ title: "Couldn't upload one or more images", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleDemoUpload(files: File[], type: MediaType) {
    setBusy("demo");
    try {
      await uploadFile(project.id, files[0], type);
      await refresh();
      push({ title: "Demo media added", tone: "success" });
    } catch {
      push({ title: "Couldn't upload file", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleAddEmbed() {
    if (!embedUrl.trim()) return;
    setBusy("embed");
    try {
      await apiPost(`/api/v1/projects/${project.id}/media`, { type: embedType, url: embedUrl.trim() });
      setEmbedUrl("");
      await refresh();
      push({ title: "Video embed added", tone: "success" });
    } catch {
      push({ title: "Only YouTube or Vimeo links are supported", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleDelete(id: string) {
    setBusy(id);
    try {
      await apiDelete(`/api/v1/projects/${project.id}/media/${id}`);
      await refresh();
    } catch {
      push({ title: "Couldn't delete media", tone: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function handleReorder(items: Media[]) {
    try {
      await apiPatch(`/api/v1/projects/${project.id}/media/reorder`, {
        items: items.map((item, index) => ({ id: item.id, order: index + 1 })),
      });
      await refresh();
    } catch {
      push({ title: "Couldn't save new order", tone: "error" });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-[16px] font-semibold text-text">Media</h2>

      <StepSection title="Cover image" description="The primary image shown on cards and the project hero.">
        {cover ? (
          <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-md border border-border">
            <Image src={cover.url} alt="Cover" fill sizes="480px" className="object-cover" />
          </div>
        ) : (
          <div className="flex aspect-video w-full max-w-md items-center justify-center rounded-md border border-dashed border-border text-text-tertiary">
            <ImageOff className="size-6" />
          </div>
        )}
        <div className="max-w-md">
          <MediaDropzone label={cover ? "Replace cover image" : "Upload cover image"} hint="JPG or PNG, up to 8MB" accept="image/*" onFiles={handleCoverUpload} uploading={busy === "cover"} compact />
        </div>
      </StepSection>

      <StepSection title="Gallery" description="Screenshots and supporting visuals — drag to reorder.">
        <SortableGallery items={gallery} onReorder={handleReorder} onDelete={handleDelete} />
        <MediaDropzone label="Add screenshots" hint="Select multiple images" accept="image/*" multiple onFiles={handleGalleryUpload} uploading={busy === "gallery"} compact />
      </StepSection>

      <StepSection title="Architecture diagram" description="Optional — a system design or data flow diagram.">
        {diagram && (
          <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-md border border-border">
            <Image src={diagram.url} alt="Architecture diagram" fill sizes="480px" className="object-cover" />
          </div>
        )}
        <div className="max-w-md">
          <MediaDropzone label={diagram ? "Replace diagram" : "Upload diagram"} accept="image/*" onFiles={handleDiagramUpload} uploading={busy === "diagram"} compact />
        </div>
      </StepSection>

      <StepSection title="Demo video" description="Upload a recording/GIF, or embed a YouTube / Vimeo link. Live site URLs aren't accepted.">
        {demos.length > 0 && (
          <div className="flex flex-col gap-2">
            {demos.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <span className="flex items-center gap-2 text-[12.5px] text-text">
                  {d.provider === "UPLOAD" ? <Film className="size-3.5 text-text-tertiary" /> : <Video className="size-3.5 text-text-tertiary" />}
                  {d.provider === "UPLOAD" ? d.url.split("/").pop() : d.url}
                </span>
                <button onClick={() => handleDelete(d.id)} className="text-text-tertiary transition-fast hover:text-danger" aria-label="Delete">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <MediaDropzone label="Upload demo GIF" accept="image/gif" onFiles={(f) => handleDemoUpload(f, "DEMO_GIF")} uploading={busy === "demo"} compact />
          <MediaDropzone label="Upload screen recording" accept="video/*" onFiles={(f) => handleDemoUpload(f, "SCREEN_RECORDING")} uploading={busy === "demo"} compact />
        </div>
        <div className="flex items-end gap-2">
          <div className="flex-1">
            <Input value={embedUrl} onChange={(e) => setEmbedUrl(e.target.value)} placeholder="https://youtube.com/watch?v=… or vimeo.com/…" />
          </div>
          <Select value={embedType} onChange={(e) => setEmbedType(e.target.value as typeof embedType)} className="w-44">
            <option value="SCREEN_RECORDING">Screen Recording</option>
            <option value="VIDEO_UPLOAD">Video</option>
          </Select>
          <Button variant="secondary" onClick={handleAddEmbed} loading={busy === "embed"} type="button">
            Add link
          </Button>
        </div>
      </StepSection>

      <div className="flex items-center gap-1.5 text-[11.5px] text-text-tertiary">
        <Star className="size-3" />
        Tip: a strong cover image is the single biggest factor in getting a recruiter to click into a project.
      </div>

      <StepFooter onPrev={onPrev} onNext={onNext} />
    </div>
  );
}
