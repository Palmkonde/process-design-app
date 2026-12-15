import { useMemo, useSyncExternalStore } from "react";

// A list kept in localStorage (ADR-0002). localStorage is browser-only: the
// server renders an empty list and the client swaps in the saved items after
// hydration.
export function createLocalStore<T>(key: string) {
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const getSnapshot = () => localStorage.getItem(key) ?? "[]";
  const getServerSnapshot = () => "[]";

  function save(items: T[]) {
    localStorage.setItem(key, JSON.stringify(items));
    listeners.forEach((listener) => listener());
  }

  function useStored(): T[] {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    return useMemo(() => JSON.parse(snapshot), [snapshot]);
  }

  return { save, useStored };
}
