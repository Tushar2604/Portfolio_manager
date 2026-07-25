"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-danger-subtle">
        <AlertTriangle className="size-5 text-danger" />
      </span>
      <h1 className="text-[18px] font-semibold text-text">Something went wrong</h1>
      <p className="mt-1.5 max-w-sm text-[13px] text-text-secondary">
        An unexpected error occurred while loading this page. You can try again.
      </p>
      <Button variant="primary" size="md" className="mt-5" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
