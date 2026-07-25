import Link from "next/link";
import { CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-surface-hover">
        <CompassIcon className="size-5 text-text-tertiary" />
      </span>
      <h1 className="text-[18px] font-semibold text-text">Page not found</h1>
      <p className="mt-1.5 max-w-sm text-[13px] text-text-secondary">
        The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <Button asChild variant="primary" size="md" className="mt-5">
        <Link href="/">Go home</Link>
      </Button>
    </div>
  );
}
