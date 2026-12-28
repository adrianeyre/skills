// Every theme's contrast, in light and dark (WCAG 2.2 AA: 1.4.3 and 1.4.11).
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Colours, themes } from "../site/themes.ts";

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [dark = 0, light = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => x - y,
  );
  return (light + 0.05) / (dark + 0.05);
}

const text: readonly (readonly [keyof Colours, readonly (keyof Colours)[]])[] =
  [
    ["ink", ["page", "surface", "primary-soft"]],
    ["muted", ["page", "surface", "primary-soft", "well"]],
    ["primary", ["page", "surface", "primary-soft"]],
    ["on-primary", ["primary"]],
    ["only", ["only-soft"]],
  ];
const controls: typeof text = [
  ["control-line", ["page", "surface"]],
  ["star", ["surface"]],
];

test("there are six themes, and no two share a main colour", () => {
  const all = Object.values(themes);
  assert.equal(all.length, 6);
  for (const mode of ["light", "dark"] as const) {
    assert.equal(new Set(all.map((theme) => theme[mode].primary)).size, 6);
  }
});

test("every theme's text and controls have enough contrast", () => {
  for (const [id, theme] of Object.entries(themes)) {
    for (const mode of ["light", "dark"] as const) {
      const colours: Colours = theme[mode];
      for (const [pairs, least] of [
        [text, id === "contrast" ? 7 : 4.5],
        [controls, 3],
      ] as const) {
        for (const [front, backs] of pairs) {
          for (const back of backs) {
            const ratio = contrast(colours[front], colours[back]);
            assert.ok(
              ratio >= least,
              `${id}, ${mode}: ${front} on ${back} is ${ratio.toFixed(2)}`,
            );
          }
        }
      }
    }
  }
});
