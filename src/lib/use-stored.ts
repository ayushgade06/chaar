"use client";
import { useCallback, useSyncExternalStore } from "react";

// localStorage-backed value that renders `fallback` on the server and during hydration, then the stored value.
const EVT = "chaar:storage";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
};

export function useStored<T extends string>(key: string, fallback: T, valid: readonly T[]): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => { const v = localStorage.getItem(key) as T | null; return v && valid.includes(v) ? v : fallback; },
    () => fallback,
  );
  const set = useCallback((v: T) => { localStorage.setItem(key, v); window.dispatchEvent(new Event(EVT)); }, [key]);
  return [value, set];
}

const subOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => { window.removeEventListener("online", cb); window.removeEventListener("offline", cb); };
};
export const useOnline = () => useSyncExternalStore(subOnline, () => navigator.onLine, () => true);
