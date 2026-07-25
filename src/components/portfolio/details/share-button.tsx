"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { apiPost } from "@/lib/api-client";

export function ShareButton({ projectId }: { projectId: string }) {
  const [copied, setCopied] = useState(false);
  const { push } = useToast();

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      push({ title: "Link copied to clipboard", tone: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      push({ title: "Couldn't copy link", tone: "error" });
    }
    apiPost(`/api/v1/projects/${projectId}/share`, { channel: "LINK_COPY" }).catch(() => {});
  }

  return (
    <Button variant="secondary" size="md" onClick={handleShare}>
      {copied ? <Check className="size-3.5" /> : <Share2 className="size-3.5" />}
      Share
    </Button>
  );
}
