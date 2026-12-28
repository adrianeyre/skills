// Draws the icons and share image in site/public/ from the sources beside
// this file, with the Chrome on this machine: `pnpm images`. The results are
// committed, so building the site never needs a browser.
//
// - icon.svg: the rounded tile, for browsers and as the page's logo.
// - icon-full-bleed.svg: the same mark on a full square, inside the 80% safe
//   zone, for places that cut their own shape: iPhone and iPad home screens,
//   Android's maskable icons and Windows tiles.
// - og-image.html: the 1200 by 630 share image.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Page } from "playwright-core";

const here = import.meta.dirname;
const out = join(here, "..", "public");
mkdirSync(out, { recursive: true });

const tile = "icon.svg";
const square = "icon-full-bleed.svg";
const icons: readonly { file: string; source: string; size: number }[] = [
  { file: "icon-96.png", source: tile, size: 96 },
  { file: "icon-192.png", source: tile, size: 192 },
  { file: "icon-512.png", source: tile, size: 512 },
  { file: "icon-maskable-192.png", source: square, size: 192 },
  { file: "icon-maskable-512.png", source: square, size: 512 },
  { file: "apple-touch-icon.png", source: square, size: 180 },
  { file: "mstile-150x150.png", source: square, size: 150 },
  { file: "mstile-310x310.png", source: square, size: 310 },
];

async function draw(page: Page, source: string, size: number): Promise<Buffer> {
  const svg = readFileSync(join(here, source)).toString("base64");
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>body{margin:0}img{display:block}</style><img width="${String(size)}" height="${String(size)}" src="data:image/svg+xml;base64,${svg}">`,
  );
  return page.screenshot({ omitBackground: true, type: "png" });
}

/** An .ico holding PNGs, which every current browser reads. */
function ico(images: readonly { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
}

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const { file, source, size } of icons) {
    writeFileSync(join(out, file), await draw(page, source, size));
  }
  const favicons = [];
  for (const size of [16, 32, 48]) {
    favicons.push({ size, png: await draw(page, tile, size) });
  }
  writeFileSync(join(out, "favicon.ico"), ico(favicons));
  copyFileSync(join(here, tile), join(out, "icon.svg"));

  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(pathToFileURL(join(here, "og-image.html")).href);
  await page.evaluate("document.fonts.ready");
  await page.screenshot({ path: join(out, "og-image.png") });
} finally {
  await browser.close();
}
console.log("Drew the icons and share image in site/public/");
