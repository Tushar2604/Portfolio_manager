"use client";

import { useEffect, useRef } from "react";

function getSessionId(): string {
  const key = "gif_session_id";
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(key, id);
  }
  return id;
}

/**
 * Records exactly one ProjectView per visit, sent when the visitor leaves
 * (tab hidden / navigated away) so the read-time is captured in the same
 * event rather than double-counting an immediate "view" plus a later one.
 */
export function ViewTracker({ projectId }: { projectId: string }) {
  const startRef = useRef<number | null>(null);
  const sentRef = useRef(false);

  useEffect(() => {
    const sessionId = getSessionId();
    startRef.current = Date.now();
    sentRef.current = false;

    function send() {
      if (sentRef.current || startRef.current === null) return;
      sentRef.current = true;
      const readTimeSeconds = Math.round((Date.now() - startRef.current) / 1000);
      const payload = JSON.stringify({ sessionId, readTimeSeconds });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(`/api/v1/projects/${projectId}/view`, new Blob([payload], { type: "application/json" }));
      } else {
        fetch(`/api/v1/projects/${projectId}/view`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    }

    function onVisibilityChange() {
      if (document.visibilityState === "hidden") send();
    }

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", send);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", send);
      send();
    };
  }, [projectId]);

  return null;
}
