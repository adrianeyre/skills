// Shared by the browser tests: the site as last built, served, in Chrome.
import { after, before } from "node:test";
import { type Browser, chromium, type Page } from "playwright-core";
import { serve } from "../../site/serve.ts";

/** Sets up a file's tests; `open` gives each one a page of its own. */
export function useSite(): (
  path: string,
  options?: Parameters<Browser["newPage"]>[0],
) => Promise<Page> {
  let browser: Browser;
  let server: Awaited<ReturnType<typeof serve>>;
  before(async () => {
    server = await serve(0);
    browser = await chromium.launch({ channel: "chrome" });
  });
  after(async () => {
    await browser.close();
    server.close();
  });
  return async (path, options) => {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      reducedMotion: "reduce",
      ...options,
    });
    page.setDefaultTimeout(15_000);
    await page.goto(server.url + path);
    return page;
  };
}
