// Rebuilds data/skills.json, the full list of skills: `pnpm catalogue`.
//
// It reads every SKILL.md in the repositories data/sources.json trusts,
// takes each skill's name and description from its front matter, files it
// under a category and adds our picks (data/picks.json) on top. Nothing it
// downloads is run. It needs a GitHub token: GITHUB_TOKEN, or the GitHub
// CLI's (`gh auth token`).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { categorise } from "./categorise.ts";
import { firstSentences, frontMatter } from "./front-matter.ts";

interface Source {
  repo: string;
  /** Published by the team behind the product its skills are about. */
  official?: true;
  /** Where its skills go; without one, each is filed by its words. */
  category?: string;
  /** Only folders matching this pattern. */
  only?: string;
  /** Never folders matching this pattern. */
  skip?: string;
}

interface Pick {
  name: string;
  repo: string;
  path: string;
  category: string;
  description: string;
  onlyFor?: string;
  featured?: true;
}

interface Entry extends Pick {
  pick?: true;
}

interface Repo {
  branch: string;
  stars: number;
  updated: string;
  licensed: boolean;
  official: boolean;
}

const data = join(import.meta.dirname, "..", "data");
const read = (file: string): unknown =>
  JSON.parse(readFileSync(join(data, file), "utf8"));

const token =
  process.env["GITHUB_TOKEN"] ??
  execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();

/** Folders that hold tests, samples, copies or old versions, not skills. */
const notSkills =
  /(^|\/)(\.[^/]+|_?tests?|__tests__|fixtures?|testdata|evals?|examples?|templates?|benchmarks?|bench|deprecated|legacy|[^/]*-legacy|in-progress|dist|i18n|node_modules|vendor|vendored|internal|sandbox)(\/|$)/i;

const skillFile = (path: string) =>
  path === "" ? "SKILL.md" : `${path}/SKILL.md`;

/**
 * The one agent a skill is for, when its name says so. Datadog's and other
 * vendors' skills about monitoring an agent are for anyone, hence the short
 * list of patterns.
 */
function onlyFor(name: string, compatibility: string): string | undefined {
  if (/claude-code|claude-settings|claude-md|claude-automation/.test(name)) {
    return "claude";
  }
  if (
    /^copilot-(cli-quickstart|instructions|spaces|pr-)|awesome-github-copilot/.test(
      name,
    )
  ) {
    return "copilot";
  }
  if (
    /^(requires|designed for|only)?\s*claude code\b(?!.*\b(or|and|codex|cursor)\b)/i.test(
      compatibility,
    )
  ) {
    return "claude";
  }
  return undefined;
}

/** Does `work` on every item, `limit` at a time. */
async function each<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await work(items[index] as T);
    }
  };
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

/** Asks GitHub's API, trying again when it's busy. Undefined for not found. */
async function github(path: string, body?: object): Promise<unknown> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`https://api.github.com/${path}`, {
      method: body === undefined ? "GET" : "POST",
      headers: { Authorization: `Bearer ${token}` },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      signal: AbortSignal.timeout(30_000),
    }).catch((error: unknown) => {
      if (attempt >= 4) throw error;
      return undefined;
    });
    if (response?.ok) return response.json();
    if (response?.status === 404) return undefined;
    if (attempt >= 4) {
      throw new Error(`${path}: HTTP ${String(response?.status)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 2000 * attempt));
  }
}

/** The text of many files fifty to a request, by path. */
async function readFiles(
  repo: string,
  paths: readonly string[],
): Promise<Map<string, string>> {
  const [owner, name] = repo.split("/");
  const batches: string[][] = [];
  for (let i = 0; i < paths.length; i += 50) {
    batches.push(paths.slice(i, i + 50));
  }
  const texts = new Map<string, string>();
  await each(batches, 2, async (batch) => {
    const files = batch.map(
      (path, i) =>
        `f${String(i)}: object(expression: ${JSON.stringify(`HEAD:${path}`)}) { ... on Blob { text } }`,
    );
    const answer = (await github("graphql", {
      query: `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { ${files.join(" ")} } }`,
      variables: { owner, name },
    })) as {
      data?: { repository: Record<string, { text?: string | null } | null> };
      errors?: { message: string }[];
    };
    if (answer.data === undefined) {
      throw new Error(`${repo}: ${answer.errors?.[0]?.message ?? "no answer"}`);
    }
    for (const [i, path] of batch.entries()) {
      const text = answer.data.repository[`f${String(i)}`]?.text;
      if (text != null) texts.set(path, text);
    }
  });
  return texts;
}

async function readSource(
  source: Source,
  picks: ReadonlyMap<string, Pick>,
): Promise<{ repo: Repo; skills: Entry[] } | undefined> {
  const about = await github(`repos/${source.repo}`);
  const tree = await github(`repos/${source.repo}/git/trees/HEAD?recursive=1`);
  if (about === undefined || tree === undefined) {
    console.warn(`${source.repo}: not found, left out`);
    return undefined;
  }
  const info = about as {
    default_branch: string;
    stargazers_count: number;
    pushed_at: string;
    license: { spdx_id: string } | null;
  };
  const { tree: files, truncated } = tree as {
    tree: { path: string }[];
    truncated: boolean;
  };
  if (truncated) console.warn(`${source.repo}: too big to list in full`);

  const only = new RegExp(source.only ?? "");
  const skip = source.skip === undefined ? undefined : new RegExp(source.skip);
  // A pattern that starts in a dot folder means that folder.
  const inDotFolder = source.only?.startsWith("^\\.") ?? false;
  const folders = files
    .filter(({ path }) => /(^|\/)SKILL\.md$/.test(path))
    .map(({ path }) => path.replace(/\/?SKILL\.md$/, ""))
    .filter((path) => {
      if (picks.has(`${source.repo}/${path}`)) return true;
      const plain = path
        .replace(inDotFolder ? /^\.[^/]+\// : "", "")
        .replace("/.curated/", "/");
      return (
        only.test(path) && skip?.test(path) !== true && !notSkills.test(plain)
      );
    });

  const texts = await readFiles(source.repo, folders.map(skillFile));
  const found = folders.map((path): Entry | undefined => {
    const matter = frontMatter(texts.get(skillFile(path)) ?? "");
    const pick = picks.get(`${source.repo}/${path}`);
    if (pick !== undefined) return { ...pick, pick: true };
    const { name, description, compatibility } = matter;
    if (name === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(name)) return;
    const text = firstSentences(description ?? "");
    if (text.length < 20 || /\bdeprecated\b/i.test(text)) return;
    const agent = onlyFor(name, compatibility ?? "");
    return {
      name,
      repo: source.repo,
      path,
      category: source.category ?? categorise(name, description ?? ""),
      description: text,
      ...(agent === undefined ? {} : { onlyFor: agent }),
    };
  });

  // Some repositories keep a copy of each skill for each agent. One is
  // enough: a pick, or else the one nearest the top.
  const byName = new Map<string, Entry>();
  for (const skill of found.filter((entry) => entry !== undefined)) {
    const other = byName.get(skill.name);
    if (
      other === undefined ||
      (skill.pick && !other.pick) ||
      (Boolean(skill.pick) === Boolean(other.pick) &&
        skill.path.length < other.path.length)
    ) {
      byName.set(skill.name, skill);
    }
  }
  return {
    repo: {
      branch: info.default_branch,
      stars: info.stargazers_count,
      updated: info.pushed_at.slice(0, 10),
      licensed: info.license !== null && info.license.spdx_id !== "NOASSERTION",
      official: source.official ?? false,
    },
    skills: [...byName.values()],
  };
}

const sources = read("sources.json") as Source[];
const picks = new Map(
  (read("picks.json") as Pick[]).map((pick) => [
    `${pick.repo}/${pick.path}`,
    pick,
  ]),
);
const results = await each(sources, 6, (source) => readSource(source, picks));

const repos: Record<string, Repo> = {};
const skills: Entry[] = [];
sources.forEach(({ repo }, index) => {
  const result = results[index];
  if (result === undefined || result.skills.length === 0) {
    console.warn(`${repo}: no skills found`);
    return;
  }
  repos[repo] = result.repo;
  skills.push(...result.skills);
});

// The same skill, word for word, in two repositories: keep the official
// one, or else the more popular.
const weight = (skill: Entry) => {
  const repo = repos[skill.repo];
  return (
    (skill.pick ? 1e9 : 0) + (repo?.official ? 1e8 : 0) + (repo?.stars ?? 0)
  );
};
const kept = new Map<string, Entry>();
for (const skill of skills.toSorted((a, b) => weight(b) - weight(a))) {
  const key = `${skill.name}\n${skill.pick ? skill.repo : ""}`;
  const same = `${skill.name}\n${skill.description}`;
  if (kept.has(same)) continue;
  kept.set(skill.pick ? key + same : same, skill);
}
const list = [...kept.values()].sort(
  (a, b) =>
    a.repo.toLowerCase().localeCompare(b.repo.toLowerCase(), "en") ||
    a.name.localeCompare(b.name, "en"),
);

const missing = [...picks.keys()].filter(
  (key) => !list.some(({ repo, path }) => `${repo}/${path}` === key),
);
if (missing.length > 0) {
  throw new Error(`These picks are no longer there:\n${missing.join("\n")}`);
}
for (const repo of Object.keys(repos)) {
  if (!list.some((skill) => skill.repo === repo)) {
    Reflect.deleteProperty(repos, repo);
  }
}

// One line for each repository and skill, so changes are easy to review.
const lines = (values: string[]) => values.map((v) => `    ${v}`).join(",\n");
writeFileSync(
  join(data, "skills.json"),
  `{
  "updated": "${new Date().toISOString().slice(0, 10)}",
  "repos": {
${lines(Object.entries(repos).map(([name, repo]) => `${JSON.stringify(name)}: ${JSON.stringify(repo)}`))}
  },
  "skills": [
${lines(list.map((skill) => JSON.stringify(skill)))}
  ]
}
`,
);
console.log(
  `${String(list.length)} skills from ${String(Object.keys(repos).length)} repositories, ${String(picks.size)} of them picks`,
);
