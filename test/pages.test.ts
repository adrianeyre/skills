// The site as last built: every page's metadata, headings and links, and the files
// search engines read.
import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { before, test } from "node:test";
import { output } from "../site/build.ts";
import { siteUrl } from "../site/config.ts";

let pages: { path: string; html: string }[] = [];
const read = (file: string) => readFileSync(join(output, file), "utf8");
const all = (html: string, pattern: RegExp) =>
  [...html.matchAll(pattern)].map((match) => match[1] ?? "");
const one = (html: string, pattern: RegExp, what: string): string => {
  const found = all(html, pattern);
  assert.equal(found.length, 1, what);
  return found[0] ?? "";
};

before(() => {
  pages = globSync("**/index.html", { cwd: output }).map((file) => ({
    path: `/${file.replace(/index\.html$/, "")}`,
    html: read(file),
  }));
});

test("each page has its own title, description and address", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const { path, html } of pages) {
    const title = one(html, /<title>([^<]+)<\/title>/g, `${path} title`);
    const description = one(
      html,
      /<meta name="description" content="([^"]+)"/g,
      `${path} description`,
    );
    const address = one(
      html,
      /<link rel="canonical" href="([^"]+)"/g,
      `${path} canonical`,
    );
    assert.ok(title.length <= 65, `${path}: title is ${String(title.length)}`);
    assert.ok(
      description.length >= 70 && description.length <= 170,
      `${path}: description is ${String(description.length)}`,
    );
    assert.equal(address, siteUrl + path);
    titles.add(title);
    descriptions.add(description);
  }
  assert.equal(titles.size, pages.length);
  assert.equal(descriptions.size, pages.length);
});

test("each page has one h1, and headings never skip a level", () => {
  for (const { path, html } of [
    ...pages,
    { path: "/404", html: read("404.html") },
  ]) {
    // Each dialog has headings of its own, starting at h2.
    const main = html.replace(/<dialog[\s\S]*<\/dialog>/, "");
    const levels = all(main, /<h([1-6])[ >]/g).map(Number);
    assert.equal(levels.filter((level) => level === 1).length, 1, path);
    const from = main.slice(main.indexOf("<main"));
    let last = 0;
    for (const level of all(from, /<h([1-6])[ >]/g).map(Number)) {
      assert.ok(level <= last + 1, `${path}: h${String(level)} skips`);
      last = level;
    }
  }
});

test("ids are unique, and every link within the site leads somewhere", () => {
  const ids = new Map(
    pages.map(({ path, html }) => [path, all(html, / id="([^"]+)"/g)]),
  );
  for (const { path, html } of pages) {
    const own = ids.get(path) ?? [];
    assert.equal(new Set(own).size, own.length, `${path}: repeated id`);
    for (const href of all(html, /(?:href|src|data-index)="([/#][^"]*)"/g)) {
      const [file = "", hash] = href.split("#");
      const target = file === "" ? path : file;
      assert.ok(
        ids.has(target) || existsSync(join(output, target)),
        `${path} links to ${href}`,
      );
      if (hash) assert.ok(ids.get(target)?.includes(hash), `${path}: ${href}`);
    }
  }
});

test("structured data is valid JSON, and claims no reviews", () => {
  for (const { path, html } of pages) {
    const text = one(
      html,
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
      path,
    );
    const data = JSON.parse(text) as { "@graph": { "@type": string }[] };
    assert.ok(data["@graph"].some((item) => item["@type"] === "WebSite"));
    assert.ok(!/aggregateRating|"Review"/.test(text), path);
  }
});

test("the sitemap lists every page, and robots.txt and llms.txt are there", () => {
  const listed = all(read("sitemap.xml"), /<loc>([^<]+)<\/loc>/g).filter(
    (url) => url.endsWith("/"),
  );
  assert.deepEqual(
    listed.toSorted(),
    pages.map(({ path }) => siteUrl + path).sort(),
  );
  assert.ok(read("robots.txt").includes(`${siteUrl}/sitemap.xml`));
  assert.ok(read("llms.txt").includes("review-loop"));
  assert.equal(read("CNAME"), "skills.adrianeyre.co.uk\n");
});

test("every icon the pages and the manifest name exists", () => {
  const manifest = JSON.parse(read("site.webmanifest")) as {
    icons: { src: string }[];
  };
  for (const { src } of manifest.icons) {
    assert.ok(existsSync(join(output, src)), src);
  }
  for (const file of [
    "favicon.ico",
    "apple-touch-icon.png",
    "og-image.png",
    "browserconfig.xml",
  ]) {
    assert.ok(existsSync(join(output, file)), file);
  }
});
