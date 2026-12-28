// The skills' data, and the small functions that read, file and rate them.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { categorise } from "../scripts/categorise.ts";
import { firstSentences, frontMatter } from "../scripts/front-matter.ts";
import {
  catalogueFrom,
  loadCatalogue,
  problems,
  type SkillsFile,
} from "../site/catalogue.ts";
import { changelogHtml } from "../site/policies.ts";
import { rate } from "../site/rating.ts";
import { pack, type Skill, skillItem, unpack } from "../site/skill.ts";

const catalogue = loadCatalogue();

test("the catalogue loads, and includes every pick", () => {
  const picks = JSON.parse(
    readFileSync(join(import.meta.dirname, "../data/picks.json"), "utf8"),
  ) as { repo: string; path: string; description: string }[];
  for (const pick of picks) {
    const skill = catalogue.skills.find(
      ({ repo, path }) => repo === pick.repo && path === pick.path,
    );
    assert.equal(skill?.pick, true, `${pick.repo}/${pick.path}`);
    assert.equal(
      skill.description,
      pick.description,
      `${pick.repo}/${pick.path}: run pnpm catalogue`,
    );
  }
});

test("review-loop is listed, for Claude only", () => {
  const skill = catalogue.skills.find(({ name }) => name === "review-loop");
  assert.equal(skill?.repo, "adrianeyre/review-loop");
  assert.equal(skill.onlyFor, "claude");
});

test("mistakes in the data are found", () => {
  const file: SkillsFile = {
    updated: "today",
    repos: {},
    skills: [
      {
        name: "Bad Name",
        repo: "a/b",
        path: "x",
        category: "nope",
        description: "Short",
      },
    ],
  };
  const found = problems(file).join("\n");
  for (const words of [
    "YYYY-MM-DD",
    `isn't in "repos"`,
    "SKILL.md",
    "unknown category",
    "20 to 200",
  ]) {
    assert.ok(found.includes(words), words);
  }
});

test("ratings run from 1 to 5 in halves", () => {
  const none = { official: false, pick: false, maintained: false };
  const all = { official: true, pick: true, maintained: true };
  assert.equal(rate({ stars: 0, ...none }), 1);
  assert.equal(rate({ stars: 499, ...none }), 1);
  assert.equal(rate({ stars: 500, ...none }), 1.5);
  assert.equal(rate({ stars: 25_000, ...none }), 2.5);
  assert.equal(rate({ stars: 100_000, ...all }), 5);
  for (const { rating } of catalogue.skills) {
    assert.ok(rating >= 1 && rating <= 5 && Number.isInteger(rating * 2));
  }
});

test("a repository untouched for six months isn't counted as maintained", () => {
  const rated = (updated: string) =>
    catalogueFrom({
      updated: "2026-12-28",
      repos: {
        "a/b": {
          branch: "main",
          stars: 0,
          updated,
          licensed: true,
          official: false,
        },
      },
      skills: [
        {
          name: "x",
          repo: "a/b",
          path: "x",
          category: "ai",
          description: "Does something or other.",
        },
      ],
    }).skills[0]?.rating;
  assert.equal(rated("2026-12-01"), 1.5);
  assert.equal(rated("2026-01-01"), 1);
});

test("the search index unpacks to the same skills", () => {
  const plain = (skills: readonly Skill[]) =>
    skills.map((skill) => ({ ...skill, onlyFor: skill.onlyFor ?? null }));
  const copy = unpack(
    JSON.parse(JSON.stringify(pack(catalogue.skills))) as ReturnType<
      typeof pack
    >,
  );
  assert.deepEqual(plain(copy), plain(catalogue.skills));
});

test("front matter is read in every style skills use", () => {
  const read = (yaml: string) => frontMatter(`---\n${yaml}\n---\n# Hi`);
  assert.deepEqual(read("name: a\ndescription: One: two"), {
    name: "a",
    description: "One: two",
  });
  assert.equal(
    read('name: a\ndescription: "Says \\"hi\\""').description,
    'Says "hi"',
  );
  assert.equal(read("description: 'It''s'\nname: a").description, "It's");
  assert.equal(
    read("name: a\ndescription: >-\n  Two\n  lines\nlicense: MIT").description,
    "Two lines",
  );
  assert.deepEqual(frontMatter("# No front matter"), {});
});

test("descriptions are cut at a sentence, without Markdown or hidden text", () => {
  assert.equal(
    firstSentences(`**Does** \`this\`. ${"Then that. ".repeat(40)}`).length <=
      200,
    true,
  );
  assert.equal(firstSentences("See [docs](https://x.y).\u200B"), "See docs.");
  const long = firstSentences("word ".repeat(100));
  assert.ok(long.length <= 200 && long.endsWith("word…"));
});

test("skills are filed by their name first, then their description", () => {
  assert.equal(categorise("kubernetes-deploy", "Ships things."), "cloud");
  assert.equal(categorise("helper", "Edits PDF files."), "documents");
  assert.equal(categorise("zzz", "Zzz."), "backend");
});

test("text from other repositories can't add HTML to the page", () => {
  const html = skillItem({
    name: "x",
    repo: "a/b",
    branch: "main",
    path: "x",
    category: "ai",
    description: `<img src=x onerror="alert(1)">`,
    rating: 1,
    stars: 0,
    pick: false,
    featured: false,
  });
  assert.ok(!html.includes("<img"));
});

test("the changelog's headings fit under its dialog's, and HTML is text", () => {
  const html = changelogHtml(
    "# Changelog\n\n## [1.1.0](https://x.y) (2027-01-01)\n\n### Features\n\n* add <script>alert(1)</script>\n",
  );
  assert.match(html, /^<h3><a href="https:\/\/x\.y">1\.1\.0<\/a>/);
  assert.match(html, /<h4>Features<\/h4>/);
  assert.ok(!html.includes("<script>"));
});
