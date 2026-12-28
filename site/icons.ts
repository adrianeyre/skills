// One icon for each category, from Phosphor's filled set (MIT). They're put
// in the page once and drawn wherever `icon()` names one.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const names: Record<string, string> = {
  "code-review": "git-pull-request",
  testing: "test-tube",
  workflow: "kanban",
  design: "paint-brush",
  "web-mobile": "browser",
  backend: "hard-drives",
  data: "database",
  security: "shield-check",
  cloud: "cloud",
  ai: "brain",
  documents: "file-text",
  marketing: "megaphone",
  business: "briefcase",
  research: "flask",
  creative: "film-slate",
};

const folder = join(
  import.meta.dirname,
  "../node_modules/@phosphor-icons/core/assets/fill",
);

/** The cog that opens the settings, from the same set. */
export const cogIcon = readFileSync(
  join(folder, "gear-six-fill.svg"),
  "utf8",
).replace(
  "<svg ",
  '<svg fill="currentColor" aria-hidden="true" focusable="false" ',
);

/** Every category's icon, hidden, for `icon()` in site/skill.ts to use. */
export const iconSprite = `<svg hidden>${Object.entries(names)
  .map(([id, name]) => {
    const svg = readFileSync(join(folder, `${name}-fill.svg`), "utf8");
    return `<symbol id="icon-${id}" viewBox="0 0 256 256">${svg.replace(/^<svg[^>]*>|<\/svg>\s*$/g, "")}</symbol>`;
  })
  .join("")}</svg>`;
