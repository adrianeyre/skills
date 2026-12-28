// Reading, saving and applying the settings (site/settings.ts). Each is kept
// in this browser's local storage under its own name, and only while it's
// different from the default.
import {
  defaultOf,
  type SettingName,
  settingNames,
  settings,
} from "../settings.ts";

/** Sent to the window when a setting changes, here or in another tab. */
export const changedEvent = "settings-changed";

// Storage can be turned off. A setting then lasts for this page.
const unsaved = new Map<SettingName, string>();

export function preference(name: SettingName): string {
  let value: string | null | undefined = unsaved.get(name);
  try {
    value ??= localStorage.getItem(name);
  } catch {
    /* Not kept. */
  }
  return value != null && Object.hasOwn(settings[name].options, value)
    ? value
    : defaultOf(name);
}

export function setPreference(name: SettingName, value: string): void {
  try {
    if (value === defaultOf(name)) localStorage.removeItem(name);
    else localStorage.setItem(name, value);
    unsaved.delete(name);
  } catch {
    unsaved.set(name, value);
  }
  applyPreferences();
}

/** Puts what the stylesheet needs on the root, and tells the page. */
export function applyPreferences(): void {
  for (const name of ["mode", "theme", "motion"] as const) {
    const value = preference(name);
    if (value === defaultOf(name)) {
      document.documentElement.removeAttribute(`data-${name}`);
    } else {
      document.documentElement.setAttribute(`data-${name}`, value);
    }
  }
  dispatchEvent(new Event(changedEvent));
}

export function resetPreferences(): void {
  unsaved.clear();
  try {
    for (const name of [...settingNames, "menu-width"]) {
      localStorage.removeItem(name);
    }
  } catch {
    /* Nothing was kept. */
  }
  applyPreferences();
}
