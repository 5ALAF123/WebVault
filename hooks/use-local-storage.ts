"use client";

import * as React from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = React.useState<T>(initialValue);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) setValue(JSON.parse(stored) as T);
    } catch {
      return;
    } finally {
      setHydrated(true);
    }
  }, [key]);

  React.useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === key && e.newValue !== null) {
        try {
          setValue(JSON.parse(e.newValue) as T);
        } catch {
          return;
        }
      }
    }
    function onCustom(e: Event) {
      const detail = (e as CustomEvent).detail as { key: string; value: unknown } | undefined;
      if (detail?.key === key) setValue(detail.value as T);
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("webvault:local-storage", onCustom as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("webvault:local-storage", onCustom as EventListener);
    };
  }, [key]);

  const setStored = React.useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
          window.dispatchEvent(
            new CustomEvent("webvault:local-storage", { detail: { key, value: resolved } })
          );
        } catch {
          return prev;
        }
        return resolved;
      });
    },
    [key]
  );

  return [value, setStored, hydrated] as const;
}
