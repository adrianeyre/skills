// Takes the README's screenshots into docs/images/, with the Chrome on this
// machine: `pnpm screenshots`. The results are committed.
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { buildSite } from "../site/build.ts";
import { serve } from "../site/serve.ts";

const out = join(import.meta.dirname, "..", "docs", "images");

const shots: readonly {
  name: string;
  path: string;
  width?: number;
  height?: number;
  dark?: boolean;
  before?: (page: Page) => Promise<void>;
}[] = [
  { name: "home", path: "/" },
  { name: "home-dark", path: "/", dark: true },
  {
    name: "search",
    path: "/?q=postgres&rating=3",
    before: (page) => page.locator("#results .skill").first().waitFor(),
  },
  { name: "category", path: "/category/security/" },
  { name: "install", path: "/install/" },
  { name: "how-we-choose", path: "/how-we-choose/" },
  {
    name: "accessibility",
    path: "/",
    before: async (page) => {
      // Pressed where it is: click() would scroll the page first.
      await page
        .getByRole("button", { name: "Accessibility" })
        .dispatchEvent("click");
    },
  },
  {
    name: "picks",
    path: "/",
    before: async (page) => {
      await page.evaluate(
        `document.querySelector("#result-count").scrollIntoView({ behavior: "instant" })`,
      );
    },
  },
  { name: "settings", path: "/settings/" },
  { name: "phone", path: "/", width: 390, height: 844 },
];

await buildSite();
const { url, close } = await serve(0);
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const { name, path, width, height, dark, before } of shots) {
    const page = await browser.newPage({
      viewport: { width: width ?? 1360, height: height ?? 850 },
      colorScheme: dark ? "dark" : "light",
      reducedMotion: "reduce",
    });
    await page.goto(url + path);
    await page.evaluate("document.fonts.ready");
    await page.waitForLoadState("networkidle");
    await before?.(page);
    // Chrome can draw the header over the footer in its first screenshot of a
    // page, so that one is thrown away.
    await page.screenshot();
    await page.screenshot({ path: join(out, `${name}.png`) });
    await page.close();
  }
} finally {
  await browser.close();
  close();
}
console.log(`Took ${String(shots.length)} screenshots into docs/images/`);
