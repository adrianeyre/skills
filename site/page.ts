// The site's pages as HTML: the home page, each category's pages, the two
// guides (site/guides.ts), the settings and the not-found page. Our picks and every
// category page can be read without JavaScript; site/browser/main.ts adds
// the search and filters, which cover every skill.
import {
  type Catalogue,
  type Category,
  categories,
  picksIn,
  skillsIn,
} from "./catalogue.ts";
import { repositoryUrl, siteName, siteUrl } from "./config.ts";
import { chooseGuide, type Guide, installGuide } from "./guides.ts";
import { escapeHtml } from "./html.ts";
import { cogIcon, iconSprite } from "./icons.ts";
import { type FooterDialog, policies } from "./policies.ts";
import { categoryUrl, structuredData } from "./seo.ts";
import { defaultOf, settingNames, settings } from "./settings.ts";
import { agents, icon, type Skill, skillItem } from "./skill.ts";

export interface Site {
  readonly catalogue: Catalogue;
  readonly version: string;
  readonly dialogs: readonly FooterDialog[];
  /** The built files' addresses, from the root: `/assets/…`. */
  readonly assets: {
    /** Sets the mode and theme before the page is drawn. */
    readonly look: string;
    readonly script: string;
    readonly style: string;
    /** The illustrations, on the pages that have them (site/demos/). */
    readonly demos: { readonly script: string; readonly style: string };
    readonly index: string;
    readonly fonts: readonly string[];
  };
}

/** The day the settings page last changed. */
export const settingsUpdated = "2026-12-28";

/** How many skills a category page lists before going on to the next. */
export const perPage = 100;

const number = (value: number) => value.toLocaleString("en-GB");

const githubMark = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.53-1.34-1.3-1.7-1.3-1.7-1.06-.72.08-.71.08-.71 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.73 1.27 3.4.97.1-.76.41-1.27.74-1.56-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.2-3.1-.12-.29-.52-1.46.11-3.05 0 0 .98-.31 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.59.23 2.76.11 3.05.75.81 1.2 1.84 1.2 3.1 0 4.43-2.7 5.41-5.26 5.69.42.36.8 1.08.8 2.18v3.23c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z"/></svg>`;

const closeIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18"/></svg>`;

function head({
  site,
  title,
  description,
  url,
  data,
  demos = false,
}: {
  site: Site;
  title: string;
  description: string;
  /** The page's own address; left out for the not-found page. */
  url?: string;
  data?: string;
  /** Whether the page has illustrations. */
  demos?: boolean;
}): string {
  const t = escapeHtml(title);
  const d = escapeHtml(description);
  const image = `${siteUrl}/og-image.png`;
  const imageAlt = `${siteName}: the best agent skills for Claude, Codex, Cursor and more`;
  const indexed =
    url === undefined
      ? `<meta name="robots" content="noindex">`
      : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${siteName}">
<meta property="og:locale" content="en_GB">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${t}">
<meta property="og:description" content="${d}">
<meta property="og:image" content="${image}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${imageAlt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${t}">
<meta name="twitter:description" content="${d}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${imageAlt}">`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; font-src 'self'; manifest-src 'self'; form-action 'self'; base-uri 'none'">
<title>${t}</title>
<meta name="description" content="${d}">
${indexed}
<meta name="author" content="Adrian Eyre">
<meta name="application-name" content="Agent Skills">
<meta name="apple-mobile-web-app-title" content="Agent Skills">
<meta name="format-detection" content="telephone=no">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f3f7f4" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c1511" media="(prefers-color-scheme: dark)">
<meta name="msapplication-config" content="/browserconfig.xml">
<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" href="/icon.svg" type="image/svg+xml" sizes="any">
<link rel="icon" href="/icon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/site.webmanifest">
${site.assets.fonts.map((font) => `<link rel="preload" href="${font}" as="font" type="font/woff2" crossorigin>`).join("\n")}
<script src="${site.assets.look}"></script>
<link rel="stylesheet" href="${site.assets.style}">
<script type="module" src="${site.assets.script}" blocking="render"></script>
${demos ? `<link rel="stylesheet" href="${site.assets.demos.style}">\n<script type="module" src="${site.assets.demos.script}"></script>` : ""}
${data === undefined ? "" : `<script type="application/ld+json">${data}</script>`}
</head>`;
}

function footer(site: Site): string {
  const button = (id: string, label: string) =>
    `<li><button type="button" class="footer-link" aria-haspopup="dialog" commandfor="${id}" command="show-modal">${label}</button></li>`;
  return `<footer class="site-footer" id="site-footer">
<nav aria-label="About this site">
<ul>
<li><a class="footer-link" href="${repositoryUrl}" target="_blank" rel="noopener noreferrer">${githubMark}Website design<span class="visually-hidden">, source on GitHub, opens in a new tab</span></a></li>
${button("changelog", `Version: ${escapeHtml(site.version)}<span class="visually-hidden">, changelog</span>`)}
${policies.map(({ id, label }) => button(id, label)).join("\n")}
</ul>
</nav>
</footer>
${site.dialogs
  .map(
    ({ id, label, html }) => `<dialog id="${id}" aria-labelledby="${id}-title">
<div class="dialog-head">
<h2 id="${id}-title">${label}</h2>
<button type="button" class="icon-button" aria-label="Close ${label}" commandfor="${id}" command="close">${closeIcon}</button>
</div>
<div class="dialog-body" role="region" aria-labelledby="${id}-title" tabindex="0">
${html}
</div>
</dialog>`,
  )
  .join("\n")}`;
}

type Section = "skills" | "install" | "choose" | "settings";

function layout(
  site: Site,
  {
    headHtml,
    sidebar,
    main,
    section,
  }: { headHtml: string; sidebar: string; main: string; section?: Section },
): string {
  const link = (id: Section, href: string, label: string) =>
    `<li><a href="${href}"${id === section ? ' aria-current="true"' : ""}>${label}</a></li>`;
  return `<!doctype html>
<html lang="en-GB">
${headHtml}
<body>
${iconSprite}
<a class="skip-link" href="#main">Skip to main content</a>
<header class="site-header" id="site-header">
<a class="brand" href="/"><img src="/icon.svg" alt="" width="32" height="32">Agent Skills</a>
<nav aria-label="Main">
<ul>
${link("skills", "/", "Skills")}
${link("install", `/${installGuide.id}/`, "Install a skill")}
${link("choose", `/${chooseGuide.id}/`, "How we choose")}
</ul>
</nav>
<a class="icon-button settings-link" href="/settings/" aria-label="Settings" title="Settings"${section === "settings" ? ' aria-current="page"' : ""}>${cogIcon}</a>
</header>
<div class="columns">
<aside class="menu" aria-label="Menu">
<div class="sidebar">
${sidebar}
</div>
<div class="resizer" id="resizer" role="separator" aria-orientation="vertical" aria-label="Menu width" tabindex="0" hidden></div>
</aside>
<main id="main" tabindex="-1">
${main}
</main>
</div>
${footer(site)}
</body>
</html>
`;
}

/* ---------- The sidebar ---------- */

const searchField = `<div class="search">
<label for="q">Search all skills</label>
<input type="search" id="q" name="q" autocomplete="off" spellcheck="false">
</div>`;

function option(
  type: "radio" | "checkbox",
  name: string,
  value: string,
  label: string,
  count: number,
): string {
  const checked = type === "radio" && value === "" ? " checked" : "";
  return `<label class="option"><input type="${type}" name="${name}" value="${value}"${checked}><span class="option-label">${label}</span> <span class="option-count" data-count>${number(count)}</span></label>`;
}

/** Opens a group of filters, which can be folded away. */
const group = (name: string) => `<details class="filter-group" open>
<summary>${name}<span class="filter-chosen"></span></summary>
<fieldset>
<legend class="visually-hidden">${name}</legend>`;

/** The home page's sidebar: the search, and every filter. */
function filters(site: Site): string {
  const { skills } = site.catalogue;
  const count = (test: (skill: Skill) => boolean) => skills.filter(test).length;
  const agentOptions = Object.entries(agents).flatMap(([id, label]) => [
    option(
      "radio",
      "agent",
      id,
      label,
      count(({ onlyFor }) => onlyFor === undefined || onlyFor === id),
    ),
    ...(id === "claude"
      ? [
          option(
            "radio",
            "agent",
            "claude-only",
            "Claude only",
            count(({ onlyFor }) => onlyFor === "claude"),
          ),
        ]
      : []),
  ]);
  return `<form id="finder" role="search" aria-label="Skills" action="/" method="get" data-index="${site.assets.index}">
${searchField}
<details class="filters" id="filters">
<summary>Filters<span id="filters-active"></span></summary>
${group("Agent")}
${option("radio", "agent", "", "All agents", skills.length)}
${agentOptions.join("\n")}
</fieldset>
</details>
${group("Rating")}
${option("radio", "rating", "", "Any rating", skills.length)}
${["4", "3", "2"]
  .map((least) =>
    option(
      "radio",
      "rating",
      least,
      `${least} stars and up`,
      count(({ rating }) => rating >= Number(least)),
    ),
  )
  .join("\n")}
</fieldset>
</details>
${group("Chosen by us")}
${option(
  "checkbox",
  "picks",
  "1",
  "Our picks only",
  count(({ pick }) => pick),
)}
</fieldset>
</details>
${group("Category")}
${option("radio", "category", "", "All categories", skills.length)}
${categories.map(({ id, name }) => option("radio", "category", id, name, skillsIn(site.catalogue, id).length)).join("\n")}
</fieldset>
</details>
</details>
</form>`;
}

/** Every other page's sidebar: a search that goes home, and the categories. */
function categoryNav(site: Site, current?: Category): string {
  return `<form role="search" aria-label="Skills" action="/" method="get">
${searchField}
</form>
<nav class="category-nav" aria-labelledby="categories-title">
<details class="filters" id="filters">
<summary>Categories</summary>
<h2 class="visually-hidden" id="categories-title">Categories</h2>
<details class="filter-group" open>
<summary>All categories</summary>
<ul>
${categories
  .map(
    ({ id, name }) =>
      `<li><a class="option" href="/category/${id}/"${id === current?.id ? ' aria-current="true"' : ""}>${icon(id)}<span class="option-label">${name}</span> <span class="option-count">${number(skillsIn(site.catalogue, id).length)}</span></a></li>`,
  )
  .join("\n")}
</ul>
</details>
</details>
</nav>`;
}

/* ---------- The pages ---------- */

export function homePage(site: Site): string {
  const { catalogue } = site;
  const total = number(catalogue.skills.length);
  const picks = categories.flatMap(({ id }) => picksIn(catalogue, id));
  const title = "Best agent skills for Claude, Codex, Cursor and more";
  const description = `Search ${total} agent skills for Claude, Codex, Cursor, Gemini CLI and GitHub Copilot. Rated out of 5, with filters for category, agent and rating.`;
  const url = `${siteUrl}/`;
  const main = `<div class="hero hero-home">
<div class="hero-copy">
<h1>The best agent skills for Claude, Codex, Cursor and more</h1>
<p>${total} skills from ${number(catalogue.publishers)} publishers, <a href="/how-we-choose/#rating">rated out of 5</a> and linked to their source. Search or filter them all, or start with the ${number(picks.length)} we picked by hand.</p>
<p class="hero-links"><a class="button button-primary" href="/${installGuide.id}/">Install a skill</a> <a class="button" href="/${chooseGuide.id}/">How we choose</a></p>
</div>
<div class="hero-demo">
<div class="demo demo-search" data-demo="search" role="img" aria-label="Searching this site for “test”, choosing webapp-testing, then installing it from a terminal with one command."></div>
<button type="button" class="button demo-button" id="demo-button" hidden>Stop the demo</button>
</div>
</div>
<ul class="tiles">
<li class="tile">
<div class="demo demo-agents" data-demo="agents" role="img" aria-label="One SKILL.md file, read by Claude, Codex, Cursor, Gemini CLI and GitHub Copilot."></div>
<p><strong>One skill, many agents.</strong> Most work with all of them. We mark the ones that don't.</p>
</li>
<li class="tile">
<p class="tile-figure"><span class="stars stars-4-5" aria-hidden="true"></span></p>
<p><strong>Rated on facts.</strong> GitHub stars, upkeep and our own picks, not votes. <a href="/${chooseGuide.id}/#rating">See how ratings work</a></p>
</li>
<li class="tile">
<p class="tile-figure">${icon("security")}</p>
<p><strong>Check before you install.</strong> A skill can do anything your agent can. <a href="/${installGuide.id}/#before">See what to look for</a></p>
</li>
</ul>
<div class="results-bar">
<p id="result-count" role="status">Our ${number(picks.length)} picks</p>
<div class="results-tools" id="results-tools" hidden>
<label for="sort">Sort by</label>
<select id="sort" name="sort" form="finder">
${Object.entries(settings.sort.options)
  .map(([value, label]) => `<option value="${value}">${label}</option>`)
  .join("\n")}
</select>
<button type="reset" form="finder" class="button">Clear all</button>
</div>
</div>
<section id="results" aria-labelledby="results-title" hidden>
<h2 class="visually-hidden" id="results-title">Matching skills</h2>
<ul class="skills" id="results-list"></ul>
<div id="more" hidden></div>
<p class="empty" id="empty" hidden><strong>No skills match.</strong> Try fewer or different words, or clear the filters.</p>
</section>
<div id="picks">
${categories
  .map(
    ({ id, name }) => `<details class="group" id="group-${id}" open>
<summary><h2 class="group-title">${icon(id)}${name}</h2></summary>
<ul class="skills">
${picksIn(catalogue, id)
  .map((skill) => skillItem(skill, { showPick: false }))
  .join("\n")}
</ul>
<p class="group-all"><a href="/category/${id}/">See all ${number(skillsIn(catalogue, id).length)} skills in ${name}</a></p>
</details>`,
  )
  .join("\n")}
</div>`;
  return layout(site, {
    section: "skills",
    sidebar: filters(site),
    main,
    headHtml: head({
      site,
      demos: true,
      title,
      description,
      url,
      data: structuredData({
        title,
        description,
        url,
        skills: picks,
        updated: catalogue.updated,
      }),
    }),
  });
}

/** A category's pages, with where each goes under dist/. */
export function categoryPages(
  site: Site,
  category: Category,
): { path: string; html: string }[] {
  const all = skillsIn(site.catalogue, category.id);
  const count = Math.ceil(all.length / perPage);
  const path = (page: number) =>
    `/category/${category.id}/${page === 1 ? "" : `${String(page)}/`}`;

  return Array.from({ length: count }, (_, index) => {
    const page = index + 1;
    const start = index * perPage;
    const skills = all.slice(start, start + perPage);
    const suffix = page === 1 ? "" : `, page ${String(page)}`;
    const title = `${category.title}${suffix}`;
    const description =
      page === 1
        ? category.intro
        : `Page ${String(page)} of ${String(count)}. ${category.intro}`;
    const url = `${siteUrl}${path(page)}`;
    const step = (to: number, label: string) =>
      to < 1 || to > count
        ? ""
        : `<li><a href="${path(to)}" rel="${to < page ? "prev" : "next"}">${label}</a></li>`;
    const pages =
      count === 1
        ? ""
        : `<nav class="pages" aria-label="Pages">
<ul>
${step(page - 1, "Previous")}
${Array.from({ length: count }, (_page, i) => `<li><a href="${path(i + 1)}" aria-label="Page ${String(i + 1)}"${i === index ? ' aria-current="page"' : ""}>${String(i + 1)}</a></li>`).join("\n")}
${step(page + 1, "Next")}
</ul>
</nav>`;
    const main = `<nav class="breadcrumbs" aria-label="Breadcrumb">
<ol>
<li><a href="/">All skills</a></li>
<li><a href="${path(page)}" aria-current="page">${category.name}${suffix}</a></li>
</ol>
</nav>
<div class="hero">
<h1>${category.title}${suffix}</h1>
${page === 1 ? `<p>${category.intro}</p>` : ""}
</div>
<section aria-labelledby="list-title">
<h2 class="group-title" id="list-title">${count === 1 ? `${number(all.length)} skills` : `Skills ${number(start + 1)} to ${number(start + skills.length)} of ${number(all.length)}`}, best first</h2>
<ul class="skills">
${skills.map((skill) => skillItem(skill)).join("\n")}
</ul>
</section>
${pages}`;
    return {
      path: path(page),
      html: layout(site, {
        section: "skills",
        sidebar: categoryNav(site, category),
        main,
        headHtml: head({
          site,
          title,
          description,
          url,
          data: structuredData({
            title,
            description,
            url,
            skills,
            updated: site.catalogue.updated,
            crumbs: [{ name: category.name, url: categoryUrl(category.id) }],
          }),
        }),
      }),
    };
  });
}

export function guidePage(site: Site, guide: Guide): string {
  const url = `${siteUrl}/${guide.id}/`;
  const html = guide.html(site.catalogue);
  return layout(site, {
    section: guide.section,
    sidebar: categoryNav(site),
    main: `<div class="guide">
<article class="prose">
<h1>${guide.title}</h1>
${html}
</article>
<nav class="contents" aria-labelledby="contents-title">
<h2 id="contents-title">On this page</h2>
<ul>
${[...html.matchAll(/<h2 id="([^"]+)">(.+?)<\/h2>/g)].map(([, id = "", text = ""]) => `<li><a href="#${id}">${text}</a></li>`).join("\n")}
</ul>
</nav>
</div>`,
    headHtml: head({
      site,
      demos: html.includes("data-demo"),
      title: guide.title,
      description: guide.description,
      url,
      data: structuredData({
        title: guide.title,
        description: guide.description,
        url,
        updated: guide.updated,
        crumbs: [{ name: guide.title, url }],
      }),
    }),
  });
}

export function settingsPage(site: Site): string {
  const title = `Settings | ${siteName}`;
  const description =
    "Choose light or dark mode, one of six colour themes, how much moves, and how skills are sorted and opened. Your choices stay in your browser.";
  const url = `${siteUrl}/settings/`;
  const fields = settingNames.map((name) => {
    const setting = settings[name];
    const hint = "hint" in setting ? setting.hint : undefined;
    const choices = Object.entries(setting.options).map(
      ([value, label]) =>
        `<label class="option"><input type="radio" name="${name}" value="${value}"${value === defaultOf(name) ? " checked" : ""}><span class="option-label">${label}</span>${name === "theme" ? `<span class="swatch" data-swatch="${value}"></span>` : ""}</label>`,
    );
    return `<fieldset${hint === undefined ? "" : ` aria-describedby="${name}-hint"`}>
<legend>${setting.label}</legend>
${hint === undefined ? "" : `<p id="${name}-hint">${hint}</p>`}
<div class="choices">
${choices.join("\n")}
</div>
</fieldset>`;
  });
  return layout(site, {
    section: "settings",
    sidebar: categoryNav(site),
    main: `<div class="hero">
<h1>Settings</h1>
<p>Changes happen straight away and are kept in this browser.</p>
<noscript><p>The settings need JavaScript, which is turned off. The site follows your device's light or dark mode.</p></noscript>
</div>
<form class="settings" id="settings">
${fields.join("\n")}
<div class="settings-end">
<button type="reset" class="button">Reset all settings</button>
<p id="settings-status" role="status"></p>
</div>
</form>`,
    headHtml: head({
      site,
      title,
      description,
      url,
      data: structuredData({
        title,
        description,
        url,
        updated: settingsUpdated,
        crumbs: [{ name: "Settings", url }],
      }),
    }),
  });
}

export function notFoundPage(site: Site): string {
  return layout(site, {
    sidebar: categoryNav(site),
    main: `<div class="hero">
<h1>Page not found</h1>
<p>There's no page at this address. <a href="/">See all the skills</a> instead.</p>
</div>`,
    headHtml: head({
      site,
      title: `Page not found | ${siteName}`,
      description: "There's no page at this address.",
    }),
  });
}
