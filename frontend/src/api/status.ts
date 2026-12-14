import { useSyncExternalStore } from "react";

export type Source = "unknown" | "api" | "mock";
let current: Source = "unknown";
const listeners = new Set<() => void>();

export function setSource(s: Source) {
  if (s === current) return;
  current = s;
  listeners.forEach((l) => l());
}

export function useDataSource(): Source {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => current,
  );
}
