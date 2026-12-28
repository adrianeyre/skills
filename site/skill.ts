// What a skill is and how one looks in a list. The build and the page's own
// script both use this, so a search result looks the same as the HTML it
// replaces. Nothing here may need Node.
import { escapeHtml } from "./html.ts";

/** The agents a visitor can filter by, in the order the filter lists them. */
export const agents = {
  claude: "Claude",
  codex: "Codex",
  cursor: "Cursor",
  gemini: "Gemini CLI",
  copilot: "GitHub Copilot",
} as const;

export type AgentId = keyof typeof agents;

export interface Skill {
  readonly name: string;
  /** The GitHub repository, as `owner/name`. */
  readonly repo: string;
  readonly branch: string;
  /** The skill's folder in the repository; empty for the repository itself. */
  readonly path: string;
  /** A category's `id`. */
  readonly category: string;
  readonly description: string;
  /** Set when only one agent can use the skill, or it only makes sense there. */
  readonly onlyFor?: AgentId | undefined;
  /** From 1 to 5, in halves (site/rating.ts). */
  readonly rating: number;
  /** The repository's GitHub stars, which break ties between ratings. */
  readonly stars: number;
  /** Chosen and checked by hand (data/picks.json). */
  readonly pick: boolean;
  /** This site's author's own skill, which its row says. */
  readonly featured: boolean;
}

/** The skill's folder on GitHub. */
export function skillUrl({ repo, branch, path }: Skill): string {
  return `https://github.com/${repo}${path === "" ? "" : `/tree/${branch}/${path.split("/").map(encodeURIComponent).join("/")}`}`;
}

/** What the page says about who can use the skill. */
export function agentLabel({ onlyFor }: Skill): string {
  return onlyFor === undefined ? "Any agent" : `${agents[onlyFor]} only`;
}

/** A category's icon, from the ones site/icons.ts puts in the page. */
export const icon = (category: string): string =>
  `<svg class="icon" aria-hidden="true" focusable="false"><use href="#icon-${category}"/></svg>`;

const stars = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Best first: by rating, then our picks, then stars, then name. */
export function byRating(a: Skill, b: Skill): number {
  return (
    b.rating - a.rating ||
    Number(b.pick) - Number(a.pick) ||
    b.stars - a.stars ||
    a.name.localeCompare(b.name, "en")
  );
}

/** One skill in a list. */
export function skillItem(
  skill: Skill,
  {
    category,
    showPick = true,
  }: {
    /** Its category's name, where the list mixes categories. */
    category?: string | undefined;
    /** Whether to mark our picks; a list of nothing else has no need to. */
    showPick?: boolean;
  } = {},
): string {
  // Lets a long name wrap after a hyphen rather than mid-word.
  const name = escapeHtml(skill.name).replaceAll("-", "-<wbr>");
  const rating = String(skill.rating);
  const notes = [
    skill.pick && showPick ? `<span class="pick">Our pick</span>` : "",
    category === undefined
      ? ""
      : `<a href="/category/${skill.category}/">${escapeHtml(category)}</a>`,
    skill.stars > 0
      ? `<span>${stars.format(skill.stars)} GitHub ${skill.stars === 1 ? "star" : "stars"}</span>`
      : "",
    skill.featured ? "Made by this site's author" : "",
  ].filter(Boolean);
  return `<li class="skill">
<div class="skill-title">
<span class="skill-icon">${icon(skill.category)}</span>
<h3><a href="${escapeHtml(skillUrl(skill))}">${name}</a></h3>
<p class="skill-repo">${escapeHtml(skill.repo).replace("/", "/<wbr>")}</p>
</div>
<div class="skill-about">
<p>${escapeHtml(skill.description)}</p>
${notes.length === 0 ? "" : `<p class="skill-notes">${notes.join(" ")}</p>`}
</div>
<div class="skill-facts">
<p class="rating"><span class="stars stars-${rating.replace(".", "-")}" aria-hidden="true"></span> <span class="visually-hidden">Rated </span>${rating}<span class="visually-hidden"> out of 5</span></p>
<p class="skill-agent${skill.onlyFor === undefined ? "" : " is-only"}">${agentLabel(skill)}</p>
</div>
</li>`;
}

/* ---------- The search index ---------- */

/**
 * Every skill, packed small: repositories and categories are listed once
 * and named by position. The page's script fetches it for the search.
 */
export interface SearchIndex {
  /** Name, branch and stars. */
  readonly repos: readonly (readonly [string, string, number])[];
  readonly categories: readonly string[];
  /** Name, repository, path, category, description, rating, then flags. */
  readonly skills: readonly (readonly [
    string,
    number,
    string,
    number,
    string,
    number,
    { readonly only?: AgentId; readonly pick?: 1; readonly featured?: 1 }?,
  ])[];
}

export function pack(skills: readonly Skill[]): SearchIndex {
  const repos = [...new Set(skills.map(({ repo }) => repo))];
  const categories = [...new Set(skills.map(({ category }) => category))];
  const first = new Map(
    skills.toReversed().map((skill) => [skill.repo, skill]),
  );
  return {
    repos: repos.map((repo) => {
      const skill = first.get(repo);
      return [repo, skill?.branch ?? "main", skill?.stars ?? 0];
    }),
    categories,
    skills: skills.map((skill) => {
      const row = [
        skill.name,
        repos.indexOf(skill.repo),
        skill.path,
        categories.indexOf(skill.category),
        skill.description,
        skill.rating,
      ] as const;
      return skill.pick || skill.onlyFor !== undefined
        ? [
            ...row,
            {
              ...(skill.onlyFor === undefined ? {} : { only: skill.onlyFor }),
              ...(skill.pick ? { pick: 1 as const } : {}),
              ...(skill.featured ? { featured: 1 as const } : {}),
            },
          ]
        : row;
    }),
  };
}

export function unpack(index: SearchIndex): Skill[] {
  return index.skills.map(
    ([name, repo, path, category, description, rating, flags]) => {
      const [repoName, branch, stars] = index.repos[repo] ?? ["", "main", 0];
      return {
        name,
        repo: repoName,
        branch,
        path,
        category: index.categories[category] ?? "",
        description,
        onlyFor: flags?.only,
        rating,
        stars,
        pick: flags?.pick === 1,
        featured: flags?.featured === 1,
      };
    },
  );
}
