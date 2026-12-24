"use client";

import { useEffect, useRef } from "react";

const REFETCH_INTERVAL_MS = 15000;

export function useLiveRefetch(refetch: () => void | Promise<void>, enabled = true) {
  const refetchRef = useRef(refetch);
  refetchRef.current = refetch;

  useEffect(() => {
    if (!enabled) return;
    let inFlight = false;
    const run = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        await refetchRef.current();
      } catch {
        // Background refetch failures are silent; keep the current UI state.
      } finally {
        inFlight = false;
      }
    };
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") void run();
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void run();
    }, REFETCH_INTERVAL_MS);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.clearInterval(interval);
    };
  }, [enabled]);
}
