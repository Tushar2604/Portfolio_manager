import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function formatFullDate(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatDuration(
  start: Date | string | null | undefined,
  end: Date | string | null | undefined,
  isOngoing: boolean,
): string {
  if (!start) return "";
  const startLabel = formatDate(start);
  if (isOngoing) return `${startLabel} — Present`;
  if (!end) return startLabel;
  const endLabel = formatDate(end);
  return startLabel === endLabel ? startLabel : `${startLabel} — ${endLabel}`;
}

export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const seconds = Math.floor((Date.now() - d.getTime()) / 1000);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.345, "week"],
    [12, "month"],
    [Number.POSITIVE_INFINITY, "year"],
  ];
  let value = seconds;
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  let unit: Intl.RelativeTimeFormatUnit = "second";
  for (const [amount, u] of units) {
    if (Math.abs(value) < amount) {
      unit = u;
      break;
    }
    value = Math.floor(value / amount);
    unit = u;
  }
  return rtf.format(-Math.round(value), unit);
}

export function readingTimeLabel(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return "—";
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}
