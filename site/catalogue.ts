// The categories, and the skills in data/skills.json with their ratings
// worked out. Loading checks every entry, so a mistake in the data fails the
// build and the tests instead of reaching the page.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { rate } from "./rating.ts";
import { type AgentId, agents, byRating, type Skill } from "./skill.ts";

export interface Category {
  /** Used in the address of the category's page: `/category/<id>/`. */
  readonly id: string;
  readonly name: string;
  /** The category page's heading and title. */
  readonly title: string;
  /** The category page's introduction and meta description. */
  readonly intro: string;
}

/** Every category, in the order the page shows them. */
export const categories: readonly Category[] = [
  {
    id: "code-review",
    name: "Code review",
    title: "Best code review skills for AI agents",
    intro:
      "Agent skills that review pull requests, find bugs and simplify code, for Claude, Codex, Cursor and other AI coding agents.",
  },
  {
    id: "testing",
    name: "Testing and debugging",
    title: "Best testing and debugging skills for AI agents",
    intro:
      "Agent skills for test-driven development, browser testing with Playwright and tracking down hard bugs, for Claude, Codex, Cursor and more.",
  },
  {
    id: "workflow",
    name: "Planning and workflow",
    title: "Best planning and workflow skills for AI agents",
    intro:
      "Agent skills that plan before they code, write specs, manage pull requests and hand work over, for Claude, Codex, Cursor and more.",
  },
  {
    id: "design",
    name: "Design and UI",
    title: "Best design and UI skills for AI agents",
    intro:
      "Agent skills for interface design, animation, accessibility and Figma, so what your AI agent builds doesn't look generic.",
  },
  {
    id: "web-mobile",
    name: "Web and mobile",
    title: "Best web and mobile development skills for AI agents",
    intro:
      "Agent skills for React, Next.js, Vue, Angular, React Native, Expo, Flutter, SwiftUI and WordPress, many from the teams behind them.",
  },
  {
    id: "backend",
    name: "Back end and languages",
    title: "Best back-end skills for AI agents",
    intro:
      "Agent skills for API design, payments, email and authentication, and for Go, Python, .NET and TypeScript.",
  },
  {
    id: "data",
    name: "Databases and data",
    title: "Best database and data skills for AI agents",
    intro:
      "Agent skills for Postgres, MySQL, MongoDB, Redis, ClickHouse, BigQuery and dbt: schemas, queries and data models.",
  },
  {
    id: "security",
    name: "Security",
    title: "Best security skills for AI agents",
    intro:
      "Agent skills that audit code, scan with Semgrep and CodeQL, check dependencies and model threats, from Trail of Bits, Cloudflare and others.",
  },
  {
    id: "cloud",
    name: "Cloud and DevOps",
    title: "Best cloud and DevOps skills for AI agents",
    intro:
      "Agent skills for AWS, Azure, Google Cloud, Cloudflare, Vercel, Terraform and Kubernetes, many from the providers themselves.",
  },
  {
    id: "ai",
    name: "AI and agents",
    title: "Best skills for building AI apps and agents",
    intro:
      "Agent skills for the Claude, OpenAI and Gemini APIs, MCP servers, LangChain and Hugging Face, and for writing skills of your own.",
  },
  {
    id: "documents",
    name: "Documents and writing",
    title: "Best document and writing skills for AI agents",
    intro:
      "Agent skills for PDF, Word, Excel and PowerPoint files, diagrams, documentation, Obsidian and Google Workspace.",
  },
  {
    id: "marketing",
    name: "Marketing and SEO",
    title: "Best marketing and SEO skills for AI agents",
    intro:
      "Agent skills for SEO audits, AI search, structured data, copywriting, conversion, launches and pricing.",
  },
  {
    id: "business",
    name: "Business and product",
    title: "Best business and product skills for AI agents",
    intro:
      "Agent skills for product management, sales, finance, operations, customer support and Salesforce.",
  },
  {
    id: "research",
    name: "Research and learning",
    title: "Best research and learning skills for AI agents",
    intro:
      "Agent skills for literature reviews, citations, statistics, scientific writing and learning something new.",
  },
  {
    id: "creative",
    name: "Video, art and games",
    title: "Best video, art and game skills for AI agents",
    intro:
      "Agent skills for making videos with Remotion and HyperFrames, posters, generative art and Godot games.",
  },
];

/** data/skills.json, which `pnpm catalogue` writes. */
export interface SkillsFile {
  /** When the list was last rebuilt, as `YYYY-MM-DD`. */
  readonly updated: string;
  readonly repos: Readonly<
    Record<
      string,
      {
        readonly branch: string;
        readonly stars: number;
        /** The day of its latest push. */
        readonly updated: string;
        readonly licensed: boolean;
        readonly official: boolean;
      }
    >
  >;
  readonly skills: readonly {
    readonly name: string;
    readonly repo: string;
    readonly path: string;
    readonly category: string;
    readonly description: string;
    readonly onlyFor?: AgentId;
    readonly pick?: true;
    readonly featured?: true;
  }[];
}

export interface Catalogue {
  readonly updated: string;
  /** Best first. */
  readonly skills: readonly Skill[];
  readonly publishers: number;
}

/** Every problem with the data, in words; none when it's right. */
export function problems(file: SkillsFile): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  const known = new Set(categories.map(({ id }) => id));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(file.updated)) {
    found.push(`"updated" isn't a YYYY-MM-DD date: ${file.updated}`);
  }
  for (const [repo, { branch }] of Object.entries(file.repos)) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[\w./-]+$/.test(branch)) {
      found.push(`${repo}: should be owner/name, with a plain branch name`);
    }
  }
  for (const skill of file.skills) {
    const where = `${skill.repo}/${skill.path}`;
    if (seen.has(where)) found.push(`${where} is listed twice`);
    seen.add(where);
    if (!(skill.repo in file.repos)) {
      found.push(`${where}: its repository isn't in "repos"`);
    }
    if (!/^[a-z0-9-]+$/.test(skill.name)) {
      found.push(`${where}: "name" should match the name in its SKILL.md`);
    }
    if (!known.has(skill.category)) {
      found.push(`${where}: unknown category "${skill.category}"`);
    }
    if (skill.onlyFor !== undefined && !(skill.onlyFor in agents)) {
      found.push(`${where}: unknown agent "${skill.onlyFor}"`);
    }
    if (skill.description.length < 20 || skill.description.length > 200) {
      found.push(`${where}: "description" should be 20 to 200 characters`);
    }
  }
  for (const { id } of categories) {
    if (!file.skills.some(({ category }) => category === id)) {
      found.push(`No skills in category "${id}"`);
    }
  }
  return found;
}

const sixMonths = 183 * 24 * 60 * 60 * 1000;

/** Rates and sorts the skills in `file`. */
export function catalogueFrom(file: SkillsFile): Catalogue {
  const skills = file.skills.flatMap((skill): Skill[] => {
    const repo = file.repos[skill.repo];
    if (repo === undefined) return [];
    const pick = skill.pick ?? false;
    const age = Date.parse(file.updated) - Date.parse(repo.updated);
    return [
      {
        ...skill,
        branch: repo.branch,
        stars: repo.stars,
        pick,
        featured: skill.featured ?? false,
        rating: rate({
          stars: repo.stars,
          official: repo.official,
          pick,
          maintained: repo.licensed && age < sixMonths,
        }),
      },
    ];
  });
  return {
    updated: file.updated,
    skills: skills.sort(byRating),
    publishers: new Set(
      Object.keys(file.repos).map((repo) => repo.split("/")[0]?.toLowerCase()),
    ).size,
  };
}

/** Reads and checks data/skills.json. */
export function loadCatalogue(): Catalogue {
  const path = join(import.meta.dirname, "..", "data", "skills.json");
  const file = JSON.parse(readFileSync(path, "utf8")) as SkillsFile;
  const found = problems(file);
  if (found.length > 0) {
    throw new Error(`data/skills.json:\n- ${found.join("\n- ")}`);
  }
  return catalogueFrom(file);
}

/** A category's skills, best first. */
export function skillsIn(catalogue: Catalogue, category: string): Skill[] {
  return catalogue.skills.filter((skill) => skill.category === category);
}

/** Our picks in a category: this site's author's own first, then the best. */
export function picksIn(catalogue: Catalogue, category: string): Skill[] {
  return skillsIn(catalogue, category)
    .filter(({ pick }) => pick)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}
