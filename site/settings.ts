// What a visitor can set on the settings page. The build draws the page from
// this, and the browser's scripts read and save it. Nothing here may need Node.
import { themes } from "./themes.ts";

interface Setting {
  readonly label: string;
  readonly hint?: string;
  /** Each value and its name. The first is the default. */
  readonly options: Readonly<Record<string, string>>;
}

export const settings = {
  mode: {
    label: "Mode",
    hint: "System follows your device, and changes when it does.",
    options: { system: "System", light: "Light", dark: "Dark" },
  },
  theme: {
    label: "Theme",
    hint: "Every theme works in light and dark.",
    options: Object.fromEntries(
      Object.entries(themes).map(([id, { name }]) => [id, name]),
    ),
  },
  motion: {
    label: "Motion",
    hint: "Reduced shows the demos as still pictures and turns off smooth scrolling.",
    options: { system: "System", reduce: "Reduced" },
  },
  sort: {
    label: "Sort results by",
    hint: "The order a search starts in. You can still change it for each search.",
    options: { best: "Best first", stars: "GitHub stars", name: "Name" },
  },
  links: {
    label: "Open skills in",
    options: { same: "This tab", new: "A new tab" },
  },
} as const satisfies Record<string, Setting>;

export type SettingName = keyof typeof settings;

export const settingNames = Object.keys(settings) as SettingName[];

export const defaultOf = (name: SettingName): string =>
  Object.keys(settings[name].options)[0] ?? "";
