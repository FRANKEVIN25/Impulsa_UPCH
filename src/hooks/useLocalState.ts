import { useCallback, useSyncExternalStore } from "react";
import type { SetStateAction } from "react";
const cache = new Map<string, unknown>();
const defaults = new Map<string, unknown>();
const listeners = new Set<() => void>();
let storageError = "";
const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
function read<T>(key: string, initial: T): T {
  if (cache.has(key)) return cache.get(key) as T;
  defaults.set(key, initial);
  let value = initial;
  try {
    const raw = localStorage.getItem("impulsa:" + key);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(initial))
        value = Array.isArray(parsed) ? (parsed as T) : initial;
      else if (initial !== null && typeof initial === "object")
        value =
          parsed && typeof parsed === "object" && !Array.isArray(parsed)
            ? { ...initial, ...parsed }
            : initial;
      else if (typeof parsed === typeof initial) value = parsed;
    }
  } catch {
    storageError =
      "El navegador no permite recuperar algunos datos. Exporta una copia de tu trabajo.";
  }
  cache.set(key, value);
  return value;
}
window.addEventListener("storage", (event) => {
  const keys = event.key?.startsWith("impulsa:")
    ? [event.key.slice(8)]
    : event.key === null
      ? [...cache.keys()]
      : [];
  for (const key of keys) {
    cache.delete(key);
    read(key, defaults.get(key));
  }
  emit();
});
export function useLocalState<T>(key: string, initial: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, initial));
  const setValue = useCallback(
    (action: SetStateAction<T>) => {
      const previous = read(key, initial);
      const next =
        typeof action === "function"
          ? (action as (value: T) => T)(previous)
          : action;
      cache.set(key, next);
      try {
        localStorage.setItem("impulsa:" + key, JSON.stringify(next));
      } catch {
        storageError =
          "Tus cambios siguen en esta sesión, pero no pudieron guardarse. Exporta una copia antes de cerrar.";
      }
      emit();
    },
    [key, initial],
  );
  return [value, setValue] as const;
}
export function useStorageError() {
  return useSyncExternalStore(subscribe, () => storageError);
}
export function localBackup() {
  const data: Record<string, unknown> = {};
  try {
    for (const key of Object.keys(localStorage).filter((key) =>
      key.startsWith("impulsa:"),
    ))
      data[key.slice(8)] = JSON.parse(localStorage.getItem(key)!);
  } catch {
    /* Include the memory copy below. */
  }
  for (const [key, value] of cache) data[key] = value;
  return { version: 2, exportedAt: new Date().toISOString(), data };
}
