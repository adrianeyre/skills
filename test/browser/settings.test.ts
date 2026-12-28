// The settings page: each setting works, is remembered, and can be reset.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Page } from "playwright-core";
import { themes } from "../../site/themes.ts";
import { useSite } from "./browser.ts";

const open = useSite();

const token = (page: Page, name: string) =>
  page.evaluate(
    (name) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    name,
  );
const hex = (value: string) =>
  value.length === 4 ? value.replace(/[^#]/g, "$&$&") : value;
const choose = (page: Page, group: string, name: string) =>
  page
    .getByRole("group", { name: group, exact: true })
    .getByLabel(name, { exact: true })
    .check();

test("the cog is in the top right of every page and opens the settings", async () => {
  for (const width of [1280, 390]) {
    const page = await open("/", { viewport: { width, height: 800 } });
    const cog = page.getByRole("link", { name: "Settings", exact: true });
    const box = await cog.boundingBox();
    assert.ok(box !== null);
    assert.ok(box.x + box.width > width - 40, `right at ${String(width)}`);
    assert.ok(box.y < 20, `top at ${String(width)}`);
    await cog.click();
    await page.getByRole("heading", { level: 1, name: "Settings" }).waitFor();
    assert.equal(new URL(page.url()).pathname, "/settings/");
    await page.close();
  }
});

test("mode follows the device until light or dark is chosen", async () => {
  const page = await open("/settings/", { colorScheme: "dark" });
  assert.equal(await page.getByLabel("System").first().isChecked(), true);
  assert.equal(await token(page, "--page"), themes.green.dark.page);
  await page.emulateMedia({ colorScheme: "light" });
  assert.equal(await token(page, "--page"), themes.green.light.page);

  await choose(page, "Mode", "Dark");
  assert.equal(await token(page, "--page"), themes.green.dark.page);
  await page.goto(new URL("/", page.url()).href);
  assert.equal(await token(page, "--page"), themes.green.dark.page);
  await page.locator(".ad .ss-stage[data-theme=dark]").waitFor();
  assert.equal(
    await page
      .locator("meta[name=theme-color]")
      .first()
      .getAttribute("content"),
    themes.green.dark.page,
  );
  await page.close();
});

test("each theme changes the colours, in light and dark", async () => {
  const page = await open("/settings/");
  for (const [mode, label] of [
    ["light", "Light"],
    ["dark", "Dark"],
  ] as const) {
    await choose(page, "Mode", label);
    for (const theme of Object.values(themes)) {
      await choose(page, "Theme", theme.name);
      assert.equal(
        hex(await token(page, "--primary")),
        theme[mode].primary,
        `${theme.name}, ${mode}`,
      );
    }
  }
  await page.reload();
  assert.equal(await page.getByLabel("High contrast").isChecked(), true);
  await page.close();
});

test("reduced motion shows the demo as a still picture", async () => {
  const page = await open("/settings/", { reducedMotion: "no-preference" });
  await choose(page, "Motion", "Reduced");
  await page.goto(new URL("/", page.url()).href);
  await page.locator(".sd-terminal[data-show=true]").waitFor();
  assert.equal(await page.locator("#demo-button").isVisible(), false);
  await page.close();
});

test("the chosen order is used, unless an address has its own", async () => {
  const page = await open("/settings/");
  await choose(page, "Sort results by", "Name");
  const go = async (path: string) => {
    await page.goto(new URL(path, page.url()).href);
    await page.locator("#results .skill").first().waitFor();
    return page.locator("#sort").inputValue();
  };
  assert.equal(await go("/?q=react"), "name");
  assert.equal(await go("/?q=react&sort=stars"), "stars");
  assert.equal(await go("/?q=react&sort=best"), "best");
  await page.getByRole("button", { name: "Clear all" }).click();
  await page.locator("#picks").waitFor();
  assert.equal(await page.locator("#sort").inputValue(), "name");
  assert.equal(new URL(page.url()).search, "");
  // Shared, a search carries the order it was seen in.
  await page.getByLabel("Search all skills").fill("react");
  await page.locator("#results .skill").first().waitFor();
  assert.equal(new URL(page.url()).search, "?q=react&sort=name");
  await page.close();
});

test("skills open in a new tab when asked to", async () => {
  const page = await open("/settings/");
  await page.context().route("https://github.com/**", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<title>GitHub</title>",
    }),
  );
  await choose(page, "Open skills in", "A new tab");
  await page.goto(new URL("/", page.url()).href);
  const popup = page.waitForEvent("popup");
  await page.locator("#picks .skill h3 a").first().click();
  assert.match((await popup).url(), /^https:\/\/github\.com\//);
  assert.equal(new URL(page.url()).pathname, "/");
  await page.context().close();
});

test("resetting puts everything back and leaves nothing stored", async () => {
  const page = await open("/settings/");
  await choose(page, "Mode", "Dark");
  await choose(page, "Theme", "Pink");
  await choose(page, "Open skills in", "A new tab");
  await page.getByRole("separator", { name: "Menu width" }).press("End");
  assert.equal(await page.evaluate("localStorage.length"), 4);
  await page.getByRole("button", { name: "Reset all settings" }).click();
  await page.getByText("All settings are reset.").waitFor();
  assert.equal(await page.evaluate("localStorage.length"), 0);
  assert.equal(await token(page, "--primary"), themes.green.light.primary);
  assert.equal(await page.getByLabel("Green").isChecked(), true);
  assert.equal((await page.locator(".sidebar").boundingBox())?.width, 21 * 16);
  await page.close();
});
