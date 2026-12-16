import { useEffect, useRef } from "react";

// Runs `track` once for each new `key`; null means "not ready yet". The ref survives React Strict
// Mode's double-run of effects, and resets when the customer leaves the page and comes back.
export function useTrackOnce(key: string | number | null, track: () => void) {
  const tracked = useRef<string | number | null>(null);
  useEffect(() => {
    if (key === null || tracked.current === key) return;
    tracked.current = key;
    track();
  });
}
