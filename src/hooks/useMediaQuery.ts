"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Shared, SSR-safe media query subscription (single source for every responsive JS branch).
 * Server and first hydration render report `false`, so desktop markup never mismatches.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    [query]
  );
  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
