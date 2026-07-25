"use client";

import { useRef, useState } from "react";
import { Loader2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";

export function MediaDropzone({
  label,
  hint,
  accept,
  multiple,
  onFiles,
  uploading,
  compact,
}: {
  label: string;
  hint?: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  uploading?: boolean;
  compact?: boolean;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (e.dataTransfer.files.length) onFiles(Array.from(e.dataTransfer.files));
      }}
      onClick={() => inputRef.current?.click()}
      role="button"
      tabIndex={0}
      className={cn(
        "cursor-pointer rounded-md border border-dashed text-center transition-fast",
        compact ? "px-3 py-4" : "px-4 py-8",
        dragOver ? "border-accent bg-accent-subtle" : "border-border hover:border-border-strong hover:bg-surface-hover",
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.length) onFiles(Array.from(e.target.files));
          e.target.value = "";
        }}
      />
      {uploading ? (
        <Loader2 className={cn("mx-auto animate-spin text-text-tertiary", compact ? "size-4" : "size-5")} />
      ) : (
        <UploadCloud className={cn("mx-auto text-text-tertiary", compact ? "size-4" : "size-5")} />
      )}
      <p className={cn("mt-2 font-medium text-text", compact ? "text-[12px]" : "text-[12.5px]")}>{label}</p>
      {hint && <p className="mt-0.5 text-[11px] text-text-tertiary">{hint}</p>}
    </div>
  );
}
