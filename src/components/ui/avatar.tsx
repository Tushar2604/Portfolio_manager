import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZES = { sm: "size-6 text-[10px]", md: "size-8 text-[12px]", lg: "size-11 text-[14px]", xl: "size-16 text-[20px]" } as const;

export function Avatar({
  src,
  name,
  size = "md",
  className,
}: {
  src?: string | null;
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <span className={cn("relative inline-block shrink-0 overflow-hidden rounded-full bg-surface-hover", SIZES[size], className)}>
        <Image src={src} alt={name} fill sizes="64px" className="object-cover" />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-accent-subtle font-semibold text-accent",
        SIZES[size],
        className,
      )}
      aria-label={name}
    >
      {initials}
    </span>
  );
}
