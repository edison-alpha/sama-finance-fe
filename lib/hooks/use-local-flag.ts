"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/**
 * A boolean kept in localStorage and shared across components. Server render and first client render both see
 * `false`, so there is no hydration mismatch; the stored value applies right after.
 */
export function useLocalFlag(key: string): [boolean, (next: boolean) => void] {
  const storageKey = `sama.${key}`;
  const value = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(storageKey) === "1",
    () => false,
  );
  const set = useCallback(
    (next: boolean) => {
      window.localStorage.setItem(storageKey, next ? "1" : "0");
      listeners.forEach((fn) => fn());
    },
    [storageKey],
  );
  return [value, set];
}
