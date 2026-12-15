import { useMemo, useSyncExternalStore } from "react";

// Every store this page has created, so Start New Workshop reaches them all and tells
// the mounted ones to re-read. Nobody keeps a list of keys by hand.
const created = new Map<string, () => void>();

// Every key a store has saved in this browser, kept in localStorage itself so
// a page that never imported a store (the Landing Page) still finds it.
const INDEX_KEY = "local-store:keys";
const savedKeys = (): string[] => JSON.parse(localStorage.getItem(INDEX_KEY) ?? "[]");

// A list kept in localStorage (ADR-0002). localStorage is browser-only: the
// server renders an empty list and the client swaps in the saved items after
// hydration.
export function createLocalStore<T>(key: string) {
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());
  created.set(key, notify);

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const getSnapshot = () => localStorage.getItem(key) ?? "[]";
  const getServerSnapshot = () => "[]";

  function save(items: T[]) {
    localStorage.setItem(key, JSON.stringify(items));
    const keys = savedKeys();
    if (!keys.includes(key)) localStorage.setItem(INDEX_KEY, JSON.stringify([...keys, key]));
    notify();
  }

  function useStored(): T[] {
    const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    return useMemo(() => JSON.parse(snapshot), [snapshot]);
  }

  return { key, save, useStored };
}

// The key of every store with anything saved in this browser, or created on this page.
export const storeKeys = () => [...new Set([...created.keys(), ...savedKeys()])];

// The items saved under this key, as stored.
export const savedItems = (key: string): unknown[] => JSON.parse(localStorage.getItem(key) ?? "[]");

// Empties every store, for Start New Workshop. Mounted ones show empty at once, with no reload.
export function clearAllStores() {
  for (const key of storeKeys()) localStorage.removeItem(key);
  localStorage.removeItem(INDEX_KEY);
  created.forEach((notify) => notify());
}
