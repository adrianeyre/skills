// WCAG 2.2 AA: axe-core on every kind of page and every dialog, in light and
// dark, plus what it can't see: reflow, focus and text spacing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import type { AxeResults } from "axe-core";
import type { Page } from "playwright-core";
import { themes } from "../../site/themes.ts";
import { useSite } from "./browser.ts";

const open = useSite();
const axe = readFileSync(
  createRequire(import.meta.url).resolve("axe-core/axe.min.js"),
  "utf8",
);

// The illustrations are pictures, each with a text alternative, so the words
// drawn in them are left out (WCAG 1.4.3 exempts text in a picture).
async function check(page: Page, where: string): Promise<void> {
  // evaluate() isn't bound by the page's Content-Security-Policy.
  await page.evaluate(axe);
  const { violations } = await page.evaluate<AxeResults>(
    `axe.run({ exclude: ["[data-demo] > *"] }, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] })`,
  );
  assert.deepEqual(
    violations.map(({ id, nodes }) => ({
      id,
      nodes: nodes.slice(0, 3).map(({ html, failureSummary }) => ({
        html,
        failureSummary,
      })),
    })),
    [],
    where,
  );
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`axe finds nothing wrong with the pages, ${colorScheme}`, async () => {
    for (const path of [
      "/",
      "/category/security/",
      "/category/ai/2/",
      "/install/",
      "/how-we-choose/",
      "/settings/",
      "/404.html",
    ]) {
      const page = await open(path, { colorScheme });
      await check(page, path);
      await page.close();
    }
  });

  test(`axe finds nothing wrong with results and dialogs, ${colorScheme}`, async () => {
    const page = await open("/?q=claude", { colorScheme });
    await page.locator("#results .skill").first().waitFor();
    await check(page, "results");
    for (const name of [
      /^Version/,
      "Privacy Policy",
      "Terms and Conditions",
      "Cookie Policy",
      "Accessibility",
    ]) {
      await page.getByRole("contentinfo").getByRole("button", { name }).click();
      await page.getByRole("dialog").waitFor();
      await check(page, `dialog ${String(name)}`);
      await page.keyboard.press("Escape");
    }
    await page.close();
  });
}

test("axe finds nothing wrong with any theme, light or dark", async () => {
  const page = await open("/settings/");
  for (const mode of ["light", "dark"]) {
    for (const theme of Object.keys(themes)) {
      await page.goto(new URL("/settings/", page.url()).href);
      await page.locator(`[name=mode][value=${mode}]`).check();
      await page.locator(`[name=theme][value=${theme}]`).check();
      await check(page, `settings, ${theme}, ${mode}`);
      await page.goto(new URL("/?q=postgres", page.url()).href);
      await page.locator("#results .skill").first().waitFor();
      await check(page, `results, ${theme}, ${mode}`);
    }
  }
  await page.close();
});

test("pages reflow at 320 pixels wide without scrolling sideways", async () => {
  for (const path of [
    "/",
    "/?q=react",
    "/install/",
    "/how-we-choose/",
    "/settings/",
    "/category/cloud/",
  ]) {
    const page = await open(path, { viewport: { width: 320, height: 256 } });
    if (path.includes("?")) {
      await page.locator("#results .skill").first().waitFor();
    }
    // WCAG 1.4.12's spacing has to fit too.
    await page.evaluate(() => {
      for (const element of document.querySelectorAll<HTMLElement>("body *")) {
        element.style.lineHeight = "1.5";
        element.style.letterSpacing = "0.12em";
        element.style.wordSpacing = "0.16em";
      }
    });
    const [content, width] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    assert.equal(content, width, path);
    await page.close();
  }
});

test("focus is never hidden behind the header or footer", async () => {
  for (const viewport of [
    { width: 1280, height: 800 },
    { width: 390, height: 700 },
  ]) {
    const page = await open("/", { viewport });
    // To the main content, then through its links.
    await page.locator("#main").focus();
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press("Tab");
      const clear = await page.evaluate(() => {
        const box = document.activeElement?.getBoundingClientRect();
        const header = document.getElementById("site-header");
        const footer = document.getElementById("site-footer");
        if (box === undefined || header === null || footer === null)
          return false;
        return (
          box.top >= header.getBoundingClientRect().bottom - 1 &&
          box.bottom <= footer.getBoundingClientRect().top + 1
        );
      });
      assert.ok(clear, `link ${String(i + 1)} at ${String(viewport.width)}px`);
    }
    await page.close();
  }
});
