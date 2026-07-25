"use client";

import { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type TagOption = { id: string; label: string; group?: string };

export function TagMultiSelect({
  options,
  value,
  onChange,
  placeholder = "Search…",
  maxSuggestions = 8,
  className,
}: {
  options: TagOption[];
  value: string[];
  onChange: (ids: string[]) => void;
  placeholder?: string;
  maxSuggestions?: number;
  className?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedOptions = useMemo(
    () => value.map((id) => options.find((o) => o.id === id)).filter((o): o is TagOption => Boolean(o)),
    [value, options],
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return options
      .filter((o) => !value.includes(o.id))
      .filter((o) => (q ? o.label.toLowerCase().includes(q) : true))
      .slice(0, maxSuggestions);
  }, [options, value, query, maxSuggestions]);

  function addOption(id: string) {
    onChange([...value, id]);
    setQuery("");
    inputRef.current?.focus();
  }

  function removeOption(id: string) {
    onChange(value.filter((v) => v !== id));
  }

  return (
    <div className={cn("relative", className)}>
      <div
        className="flex min-h-9 flex-wrap items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5 focus-within:border-accent focus-within:ring-1 focus-within:ring-accent-border"
        onClick={() => inputRef.current?.focus()}
      >
        {selectedOptions.map((opt) => (
          <span
            key={opt.id}
            className="inline-flex items-center gap-1 rounded-sm bg-accent-subtle px-1.5 py-0.5 text-[12px] font-medium text-accent"
          >
            {opt.label}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeOption(opt.id);
              }}
              className="rounded-sm hover:opacity-70"
              aria-label={`Remove ${opt.label}`}
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && suggestions[0]) {
              e.preventDefault();
              addOption(suggestions[0].id);
            }
            if (e.key === "Backspace" && !query && selectedOptions.length) {
              removeOption(selectedOptions[selectedOptions.length - 1].id);
            }
          }}
          placeholder={selectedOptions.length ? "" : placeholder}
          className="min-w-[80px] flex-1 bg-transparent text-[13px] text-text placeholder:text-text-tertiary focus:outline-none"
        />
      </div>
      {open && suggestions.length > 0 && (
        <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-md border border-border bg-surface py-1" style={{ boxShadow: "var(--shadow-elevated)" }}>
          {suggestions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addOption(opt.id);
              }}
              className="flex w-full items-center justify-between px-3 py-1.5 text-left text-[13px] text-text hover:bg-surface-hover"
            >
              <span>{opt.label}</span>
              {opt.group && <span className="text-[11px] text-text-tertiary">{opt.group}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
