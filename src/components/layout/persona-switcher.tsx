"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Briefcase, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Persona } from "@/server/auth";

const OPTIONS: { value: Persona; label: string; icon: typeof UserRound; description: string }[] = [
  { value: "candidate", label: "Candidate", icon: UserRound, description: "Manage & showcase your projects" },
  { value: "recruiter", label: "Recruiter", icon: Briefcase, description: "Browse and evaluate portfolios" },
];

export function PersonaSwitcher({ persona }: { persona: Persona }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const current = OPTIONS.find((o) => o.value === persona) ?? OPTIONS[0];
  const Icon = current.icon;

  async function selectPersona(value: Persona) {
    setOpen(false);
    if (value === persona) return;
    await fetch("/api/dev/persona", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ persona: value }),
    });
    startTransition(() => {
      router.push(value === "recruiter" ? "/search" : "/portfolio");
      router.refresh();
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={pending}
        className="flex items-center gap-2 rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] font-medium text-text transition-fast hover:bg-surface-hover disabled:opacity-60"
      >
        <Icon className="size-3.5 text-text-tertiary" />
        <span className="hidden sm:inline">Viewing as </span>
        {current.label}
        <ChevronDown className="size-3.5 text-text-tertiary" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div
            className="absolute right-0 z-40 mt-1.5 w-64 rounded-md border border-border bg-surface p-1"
            style={{ boxShadow: "var(--shadow-elevated)" }}
          >
            {OPTIONS.map((opt) => {
              const OptIcon = opt.icon;
              const active = opt.value === persona;
              return (
                <button
                  key={opt.value}
                  onClick={() => selectPersona(opt.value)}
                  className={cn(
                    "flex w-full items-start gap-2.5 rounded-sm px-2.5 py-2 text-left transition-fast hover:bg-surface-hover",
                    active && "bg-accent-subtle",
                  )}
                >
                  <OptIcon className={cn("mt-0.5 size-4 shrink-0", active ? "text-accent" : "text-text-tertiary")} />
                  <span>
                    <span className={cn("block text-[13px] font-medium", active ? "text-accent" : "text-text")}>{opt.label}</span>
                    <span className="block text-[12px] text-text-tertiary">{opt.description}</span>
                  </span>
                </button>
              );
            })}
            <div className="mt-1 border-t border-border px-2.5 pt-2 pb-1">
              <p className="text-[11px] text-text-tertiary">Dev preview switcher — auth isn&apos;t wired up yet.</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
