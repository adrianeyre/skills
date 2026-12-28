// Every colour on the site: six themes, each in light and dark. The build
// writes them into the stylesheet as tokens, and test/themes.test.ts works
// out their contrast: text pairs meet 4.5:1 and controls 3:1 (WCAG 2.2 AA).

export type Mode = "light" | "dark";

export interface Colours {
  readonly page: string;
  readonly surface: string;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly "control-line": string;
  readonly primary: string;
  readonly "primary-soft": string;
  readonly "on-primary": string;
  readonly well: string;
  readonly only: string;
  readonly "only-soft": string;
  readonly star: string;
}

interface Theme {
  readonly name: string;
  readonly light: Colours;
  readonly dark: Colours;
}

/** The "only" label is amber and the stars gold, unless a theme says. */
const light = { only: "#7a4100", "only-soft": "#ffedd3", star: "#9a5a00" };
const dark = { only: "#ffc98a", "only-soft": "#3b2810", star: "#ffc555" };

/** The first is the default. */
export const themes = {
  green: {
    name: "Green",
    light: {
      ...light,
      page: "#f3f7f4",
      surface: "#ffffff",
      ink: "#10211a",
      muted: "#4a5d54",
      line: "#d3dfd8",
      "control-line": "#6c8177",
      primary: "#0a6847",
      "primary-soft": "#dcefe4",
      "on-primary": "#ffffff",
      well: "#e3ece6",
    },
    dark: {
      ...dark,
      page: "#0c1511",
      surface: "#14211b",
      ink: "#e6f0ea",
      muted: "#a5b8ae",
      line: "#283a31",
      "control-line": "#71897d",
      primary: "#6adba9",
      "primary-soft": "#173a2b",
      "on-primary": "#06170f",
      well: "#1a2a22",
    },
  },
  blue: {
    name: "Blue",
    light: {
      ...light,
      page: "#f2f6fb",
      surface: "#ffffff",
      ink: "#0f1d30",
      muted: "#48596f",
      line: "#d0dbe8",
      "control-line": "#6a7d94",
      primary: "#0b57b0",
      "primary-soft": "#dce9fa",
      "on-primary": "#ffffff",
      well: "#e0e9f3",
    },
    dark: {
      ...dark,
      page: "#0a121d",
      surface: "#121d2c",
      ink: "#e5edf7",
      muted: "#a4b4c8",
      line: "#26364b",
      "control-line": "#6f849e",
      primary: "#7fb8ff",
      "primary-soft": "#17335a",
      "on-primary": "#05152a",
      well: "#182638",
    },
  },
  purple: {
    name: "Purple",
    light: {
      ...light,
      page: "#f7f5fc",
      surface: "#ffffff",
      ink: "#1e1633",
      muted: "#5a5170",
      line: "#ddd6ea",
      "control-line": "#7f7598",
      primary: "#6432b8",
      "primary-soft": "#ebe2fb",
      "on-primary": "#ffffff",
      well: "#ebe6f5",
    },
    dark: {
      ...dark,
      page: "#120e1c",
      surface: "#1c162b",
      ink: "#eeeaf7",
      muted: "#b4abc8",
      line: "#362c4d",
      "control-line": "#86799f",
      primary: "#c3a3ff",
      "primary-soft": "#38255e",
      "on-primary": "#190a33",
      well: "#251d38",
    },
  },
  pink: {
    name: "Pink",
    light: {
      ...light,
      page: "#fcf4f7",
      surface: "#ffffff",
      ink: "#2e101d",
      muted: "#6c4b59",
      line: "#ecd3dd",
      "control-line": "#94707f",
      primary: "#b01657",
      "primary-soft": "#fbdfe9",
      "on-primary": "#ffffff",
      well: "#f5e3ea",
    },
    dark: {
      ...dark,
      page: "#1a0c12",
      surface: "#28141d",
      ink: "#f8e8ee",
      muted: "#cba8b6",
      line: "#472836",
      "control-line": "#9c7485",
      primary: "#ff9cc0",
      "primary-soft": "#561f38",
      "on-primary": "#330518",
      well: "#331b26",
    },
  },
  orange: {
    name: "Orange",
    // Amber would look like the theme's own colour here.
    light: {
      ...light,
      only: "#1c4c8c",
      "only-soft": "#dfeafa",
      page: "#fcf6f1",
      surface: "#ffffff",
      ink: "#2c170b",
      muted: "#68503f",
      line: "#ebd9cb",
      "control-line": "#917461",
      primary: "#a63c06",
      "primary-soft": "#fde4d5",
      "on-primary": "#ffffff",
      well: "#f5e7dc",
    },
    dark: {
      ...dark,
      only: "#a9cbff",
      "only-soft": "#1b2f4e",
      page: "#18100a",
      surface: "#251a12",
      ink: "#f7ece4",
      muted: "#c9b1a0",
      line: "#433023",
      "control-line": "#987c68",
      primary: "#ffa36b",
      "primary-soft": "#532a12",
      "on-primary": "#2e1202",
      well: "#302217",
    },
  },
  contrast: {
    name: "High contrast",
    light: {
      ...light,
      only: "#5c3000",
      star: "#6b3e00",
      page: "#ffffff",
      surface: "#ffffff",
      ink: "#000000",
      muted: "#333333",
      line: "#767676",
      "control-line": "#4d4d4d",
      primary: "#000000",
      "primary-soft": "#e6e6e6",
      "on-primary": "#ffffff",
      well: "#ededed",
    },
    dark: {
      ...dark,
      page: "#000000",
      surface: "#000000",
      ink: "#ffffff",
      muted: "#d6d6d6",
      line: "#808080",
      "control-line": "#b3b3b3",
      primary: "#ffffff",
      "primary-soft": "#333333",
      "on-primary": "#000000",
      well: "#1f1f1f",
    },
  },
} as const satisfies Record<string, Theme>;

export type ThemeId = keyof typeof themes;

/**
 * The themes as CSS. `data-theme` and `data-mode` on the root choose one, and
 * without them it's the first theme in the device's mode. An element with
 * `data-swatch` is drawn in that theme whichever is chosen.
 */
export function themesCss(): string {
  const [first] = Object.keys(themes);
  const rules = (mode: Mode, root: string): string =>
    Object.entries(themes)
      .map(([id, theme]) => {
        const chosen = id === first ? root : `${root}[data-theme="${id}"]`;
        const swatch = `${mode === "light" ? "" : `${root} `}[data-swatch="${id}"]`;
        const tokens = Object.entries(theme[mode]).map(
          ([name, value]) => `--${name}:${value};`,
        );
        return `${chosen},${swatch}{${tokens.join("")}}`;
      })
      .join("\n");
  return `${rules("light", ":root")}
@media (prefers-color-scheme: dark) {
${rules("dark", ':root:not([data-mode="light"])')}
}
${rules("dark", ':root[data-mode="dark"]')}`;
}
