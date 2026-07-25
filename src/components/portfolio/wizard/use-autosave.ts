"use client";

import { useEffect, useRef, useState } from "react";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * Debounces `value` and calls `save` after `delay` ms of inactivity. If a
 * save is already in flight when the debounce fires again, the newest value
 * is queued and flushed right after the in-flight save completes, so writes
 * are never dropped and never run concurrently.
 */
export function useAutosave<T>(value: T, save: (value: T) => Promise<void>, delay = 1500) {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const isFirstRun = useRef(true);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingRef = useRef(false);
  const pendingRef = useRef<T | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  const serialized = JSON.stringify(value);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
      return;
    }
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      void flush(value);
    }, delay);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized, delay]);

  async function flush(v: T) {
    if (savingRef.current) {
      pendingRef.current = v;
      return;
    }
    savingRef.current = true;
    setStatus("saving");
    try {
      await saveRef.current(v);
      setStatus("saved");
    } catch {
      setStatus("error");
    } finally {
      savingRef.current = false;
      if (pendingRef.current) {
        const next = pendingRef.current;
        pendingRef.current = null;
        await flush(next);
      }
    }
  }

  function flushNow() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    return flush(value);
  }

  return { status, flushNow };
}
