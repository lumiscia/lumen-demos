import { useSyncExternalStore } from "react";

export const themePreferences = ["light", "dark", "system"] as const;
export type ThemePreference = (typeof themePreferences)[number];

const storageKey = "lumen-demos-theme";
const listeners = new Set<() => void>();

function read(): ThemePreference {
  try {
    const stored = localStorage.getItem(storageKey);
    return themePreferences.find((preference) => preference === stored) ?? "system";
  } catch {
    return "system";
  }
}

let current = read();

/** Writes the preference to `<html data-theme>`, which the stylesheet's tokens key off. */
export function applyTheme(preference: ThemePreference = current) {
  if (preference === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = preference;
}

export function setThemePreference(preference: ThemePreference) {
  current = preference;
  try {
    localStorage.setItem(storageKey, preference);
  } catch {
    // Storage can be unavailable; the preference still holds for this page.
  }
  applyTheme(preference);
  for (const listener of listeners) listener();
}

export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}
