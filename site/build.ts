// Builds the website into dist/: `pnpm build`. The pages come from
// site/page.ts, the skills from data/skills.json, and the icons and share
// image from site/public/ (`pnpm images` draws those).
import { createHash } from "node:crypto";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import { build as bundle, type Plugin } from "esbuild";
import { categories, loadCatalogue } from "./catalogue.ts";
import { siteDomain } from "./config.ts";
import { chooseGuide, installGuide } from "./guides.ts";
import {
  categoryPages,
  guidePage,
  homePage,
  notFoundPage,
  settingsPage,
  settingsUpdated,
  type Site,
} from "./page.ts";
import { footerDialogs } from "./policies.ts";
import { llmsTxt, robotsTxt, sitemapXml } from "./seo.ts";
import { pack, type Skill } from "./skill.ts";
import { themesCss } from "./themes.ts";

const root = join(import.meta.dirname, "..");
export const output = join(root, "dist");

/** Puts the themes where site/styles.css imports them. */
const themesPlugin: Plugin = {
  name: "themes",
  setup(build) {
    build.onResolve({ filter: /^site:themes$/ }, ({ path }) => ({
      path,
      namespace: "themes",
    }));
    build.onLoad({ filter: /.*/, namespace: "themes" }, () => ({
      contents: themesCss(),
      loader: "css",
    }));
  },
};

/** Bundles the script and stylesheet, with a hash of each file in its name. */
async function buildAssets(skills: readonly Skill[]): Promise<Site["assets"]> {
  const { metafile } = await bundle({
    absWorkingDir: root,
    entryPoints: {
      look: "site/browser/look.ts",
      main: "site/browser/main.ts",
      demos: "site/demos/main.tsx",
      styles: "site/styles.css",
    },
    outdir: "dist/assets",
    entryNames: "[name]-[hash]",
    assetNames: "[name]-[hash]",
    bundle: true,
    minify: true,
    format: "esm",
    target: ["es2022", "chrome111", "firefox113", "safari16.4"],
    loader: { ".woff2": "file" },
    metafile: true,
    plugins: [themesPlugin],
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  const files = Object.keys(metafile.outputs).map((file) =>
    file.replace(/^dist/, ""),
  );
  const built = (name: string, extension: string): string => {
    const file = files.find(
      (path) => path.startsWith(`/assets/${name}-`) && path.endsWith(extension),
    );
    if (file === undefined) throw new Error(`No ${name}${extension} was built`);
    return file;
  };
  // What the search looks through, fetched when someone first uses it.
  const index = JSON.stringify(pack(skills));
  const hash = createHash("sha256").update(index).digest("hex").slice(0, 8);
  const indexFile = `/assets/skills-${hash}.json`;
  writeFileSync(join(output, indexFile), index);
  return {
    index: indexFile,
    look: built("look", ".js"),
    script: built("main", ".js"),
    style: built("styles", ".css"),
    demos: { script: built("demos", ".js"), style: built("demos", ".css") },
    fonts: files.filter((name) => name.endsWith(".woff2")),
  };
}

export async function buildSite(): Promise<void> {
  rmSync(output, { recursive: true, force: true });
  cpSync(join(root, "site", "public"), output, { recursive: true });

  const { version } = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  ) as { version: string };
  const catalogue = loadCatalogue();
  const site: Site = {
    catalogue,
    version,
    dialogs: footerDialogs(),
    assets: await buildAssets(catalogue.skills),
  };

  const write = (file: string, text: string) => {
    const path = join(output, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  };
  const pages = [
    { path: "/", html: homePage(site), updated: catalogue.updated },
    {
      path: "/settings/",
      html: settingsPage(site),
      updated: settingsUpdated,
    },
    ...[installGuide, chooseGuide].map((guide) => ({
      path: `/${guide.id}/`,
      html: guidePage(site, guide),
      updated: guide.updated,
    })),
    ...categories.flatMap((category) =>
      categoryPages(site, category).map((page) => ({
        ...page,
        updated: catalogue.updated,
      })),
    ),
  ];
  for (const { path, html } of pages) write(`${path}index.html`, html);
  write("404.html", notFoundPage(site));
  write("sitemap.xml", sitemapXml(pages));
  write("robots.txt", robotsTxt());
  write("llms.txt", llmsTxt(catalogue));
  write("CNAME", `${siteDomain}\n`);
}

if (import.meta.main) {
  await buildSite();
  console.log("Built the website in dist/");
}
