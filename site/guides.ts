// The two guides: how to install a skill, and how we choose and rate them.
import type { Catalogue } from "./catalogue.ts";
import { issuesUrl, repositoryUrl } from "./config.ts";
import { points, starPoints } from "./rating.ts";

export interface Guide {
  /** Its address: `/<id>/`. */
  readonly id: string;
  readonly section: "install" | "choose";
  readonly title: string;
  readonly description: string;
  /** When its text last changed, as `YYYY-MM-DD`. */
  readonly updated: string;
  readonly html: (catalogue: Catalogue) => string;
}

const command = (label: string, text: string) =>
  `<pre tabindex="0" role="region" aria-label="${label}"><code>${text}</code></pre>`;

export const installGuide: Guide = {
  id: "install",
  section: "install",
  title: "How to install an agent skill",
  description:
    "Install an agent skill in Claude Code, Codex, Cursor, Gemini CLI or GitHub Copilot: with one command or by hand, plus how to check it's safe first.",
  updated: "2026-12-28",
  html: () => `
<p class="lead">An agent skill is a folder with a <code>SKILL.md</code> file in it. The file tells your AI agent what the skill does, when to use it and how. To install one, you put its folder where your agent looks for skills.</p>

<div class="demo demo-folder" data-demo="folder" role="img" aria-label="The pdf skill's folder: SKILL.md says what the skill does and when to use it, FORMS.md has more detail, and scripts holds programs the agent can run."></div>

<h2 id="before">Before you install: check it's safe</h2>
<p>A skill runs with your agent's permissions, so it can do whatever your agent can. In December 2026, security researchers reported thousands of fake skills that used the names of popular ones to spread malware. A few minutes' checking is worth it:</p>
<ol>
<li><strong>Check who published it.</strong> Look at the owner in the GitHub address, not only the skill's name. Anyone can call a skill <code>frontend-design</code>.</li>
<li><strong>Read <code>SKILL.md</code>.</strong> It's plain text. Be wary if it tells the agent to run something as soon as it's installed, to hide what it's doing, or to send your files somewhere.</li>
<li><strong>Look at the other files.</strong> Read any scripts, and be suspicious of a bundled <code>node_modules</code> folder.</li>
<li><strong>Don't go by popularity.</strong> Install counts and stars can be faked.</li>
</ol>
<p>You can also scan a skill with a tool such as <a href="https://github.com/NVIDIA/SkillSpector">NVIDIA SkillSpector</a>. A clean scan is a good sign, not a guarantee.</p>

<h2 id="command">Install with one command</h2>
<p>The <a href="https://github.com/vercel-labs/skills">skills command-line tool</a> by Vercel works with most agents. You need <a href="https://nodejs.org/">Node.js</a>.</p>
<ol>
<li>
<p>Open the skill on GitHub from this site. Note the repository, such as <code>anthropics/skills</code>, and the skill's name, such as <code>pdf</code>.</p>
</li>
<li>
<p>In your project's folder, run:</p>
${command("Command to install a skill", "npx skills add anthropics/skills --skill pdf")}
</li>
<li>
<p>Choose your agents when it asks. To skip the question, name one:</p>
${command("Command to install a skill for one agent", "npx skills add anthropics/skills --skill pdf --agent claude-code")}
</li>
</ol>
<p>Use <code>codex</code>, <code>cursor</code>, <code>gemini-cli</code> or <code>github-copilot</code> for the others. Later, <code>npx skills list</code> shows what you've installed, <code>npx skills update</code> updates it and <code>npx skills remove</code> takes it away.</p>
<p>The tool sends anonymous usage data. Set <code>DISABLE_TELEMETRY=1</code> to turn that off.</p>

<h2 id="by-hand">Install by hand</h2>
<p>Copy the skill's whole folder, not only <code>SKILL.md</code>, into one of these places. A skill in your project works there and can be shared with your team through Git. A skill in your home folder works in all your projects.</p>
<div class="table-scroll" tabindex="0" role="region" aria-labelledby="folders-caption">
<table>
<caption id="folders-caption">Where each agent looks for skills</caption>
<thead><tr><th scope="col">Agent</th><th scope="col">In a project</th><th scope="col">For all your projects</th></tr></thead>
<tbody>
<tr><th scope="row">Claude Code</th><td><code>.claude/skills/</code></td><td><code>~/.claude/skills/</code></td></tr>
<tr><th scope="row">Codex</th><td><code>.agents/skills/</code></td><td><code>~/.agents/skills/</code></td></tr>
<tr><th scope="row">Cursor</th><td><code>.agents/skills/</code></td><td><code>~/.agents/skills/</code></td></tr>
<tr><th scope="row">Gemini CLI</th><td><code>.agents/skills/</code></td><td><code>~/.agents/skills/</code></td></tr>
<tr><th scope="row">GitHub Copilot</th><td><code>.agents/skills/</code></td><td><code>~/.agents/skills/</code></td></tr>
</tbody>
</table>
</div>
<p>For example, this installs our own <a href="https://github.com/adrianeyre/review-loop">review-loop</a> skill for Claude Code in all your projects:</p>
${command(
  "Commands to install a skill by hand",
  `git clone https://github.com/adrianeyre/review-loop.git
mkdir -p ~/.claude/skills
cp -R review-loop/.claude/skills/review-loop ~/.claude/skills/`,
)}

<h2 id="use">Use the skill</h2>
<p>You don't usually have to do anything. Your agent reads each skill's description and uses the skill when your request fits. Ask for what you want in your own words, such as “merge these two PDFs”.</p>
<p>In Claude Code you can also run a skill yourself by typing <code>/</code> and its name, such as <code>/pdf</code>. Type <code>/skills</code> to see the ones you have.</p>

<h2 id="problems">If it doesn't work</h2>
<ul>
<li><strong>Your agent can't see it.</strong> Check that <code>SKILL.md</code> is directly inside the skill's folder, as in <code>.claude/skills/pdf/SKILL.md</code>. In Claude Code, run <code>/reload-skills</code>. In other agents, start a new session.</li>
<li><strong>Your agent doesn't use it.</strong> Mention the skill by name in your request.</li>
<li><strong>It asks for something you don't have.</strong> Some skills need a command-line tool, an account or an API key. The skill's own page on GitHub says what.</li>
<li><strong>It's marked “only”.</strong> A skill marked “Claude only”, for example, relies on something the other agents don't have.</li>
</ul>
<p>Install a few skills you'll use, not dozens. Each one's description takes up some of your agent's attention, and skills that overlap can get in each other's way.</p>

<h2 id="official">Your agent's own guide</h2>
<ul>
<li><a href="https://code.claude.com/docs/en/skills">Claude Code</a></li>
<li><a href="https://developers.openai.com/codex/skills">Codex</a></li>
<li><a href="https://cursor.com/docs/context/skills">Cursor</a></li>
<li><a href="https://geminicli.com/docs/cli/skills/">Gemini CLI</a></li>
<li><a href="https://docs.github.com/en/copilot/concepts/agents/about-agent-skills">GitHub Copilot</a></li>
</ul>`,
};

/** One skill's rating, added up from the data. */
function example({ skills }: Catalogue): string {
  const skill = skills.find(
    ({ name, repo }) => name === "pdf" && repo === "anthropics/skills",
  );
  if (skill === undefined) throw new Error("The rating's example has gone");
  const forStars =
    starPoints.find(({ atLeast }) => skill.stars >= atLeast)?.points ?? 0;
  const official = points.official;
  const rest = skill.rating - points.listed - forStars - points.pick - official;
  const row = (what: string, value: number) =>
    `<li><span>${what}</span> <span>${value === 0 ? "0" : `+${String(value)}`}</span></li>`;
  return `<div class="worked">
<h3>An example: Anthropic's pdf skill</h3>
<ul>
${row("From a publisher on our list", points.listed)}
${row(`${skill.stars.toLocaleString("en-GB")} GitHub stars`, forStars)}
${row("One of our picks", points.pick)}
${row("Official: Anthropic makes Claude", official)}
${row("Updated lately, with a licence GitHub recognises", rest)}
</ul>
<p class="rating"><span class="stars stars-${String(skill.rating).replace(".", "-")}" aria-hidden="true"></span> <span>${String(skill.rating)} out of 5</span></p>
</div>`;
}

export const chooseGuide: Guide = {
  id: "how-we-choose",
  section: "choose",
  title: "How we choose and rate skills",
  description:
    "Which publishers we list, how our picks are chosen, and exactly how each agent skill gets its rating out of 5.",
  updated: "2026-12-28",
  html: (catalogue) => {
    const { skills, publishers } = catalogue;
    const total = skills.length.toLocaleString("en-GB");
    const picks = skills.filter(({ pick }) => pick).length;
    return `
<p class="lead">This site lists ${total} skills from ${String(publishers)} publishers. We chose the publishers, picked ${String(picks)} skills by hand, and rate every skill the same way.</p>

<h2 id="publishers">We choose publishers first</h2>
<p>Anyone can publish a skill, and some fake ones carry malware. So we don't list everything we can find. We keep a <a href="${repositoryUrl}/blob/main/data/sources.json">list of GitHub repositories</a> and only take skills from those. There are two kinds:</p>
<ul>
<li><strong>Official:</strong> the team behind a product publishes skills for it, such as Stripe, Supabase or Microsoft.</li>
<li><strong>Community:</strong> a developer or company whose skills are widely used or that other developers recommend.</li>
</ul>
<p>A script then reads the name and description of every skill in those repositories. It leaves out tests, examples and duplicates, and files each skill under a category by its publisher or its wording. The odd one ends up in the wrong place: <a href="${issuesUrl}">tell us</a> if you spot one.</p>

<h2 id="picks">Then we pick our favourites</h2>
<p>Skills marked “Our pick” were chosen one at a time. We started with the skills that round-ups by developers and the most-installed lists agree on, then added ones from the teams behind popular products. For each, we confirmed on GitHub that it exists, read what its author says it does and wrote our own description.</p>
<p>We haven't tested every pick on real work, and we haven't audited their code. <a href="/install/#before">Check any skill before you install it</a>.</p>

<h2 id="rating">How the rating works</h2>
<p>The rating isn't an average of reviews. It adds up facts anyone can check, from 1 to 5:</p>
<div class="table-scroll" tabindex="0" role="region" aria-labelledby="rating-caption">
<table>
<caption id="rating-caption">What counts towards a skill's rating</caption>
<thead><tr><th scope="col">What we look at</th><th scope="col">Points</th></tr></thead>
<tbody>
<tr><th scope="row">It's from a publisher on our list</th><td>${String(points.listed)}</td></tr>
${starPoints.map(({ atLeast, points: value }, i) => `<tr><th scope="row">Its repository has ${atLeast.toLocaleString("en-GB")} GitHub stars or more${i === 0 ? "" : ` (fewer than ${(starPoints[i - 1]?.atLeast ?? 0).toLocaleString("en-GB")})`}</th><td>${String(value)}</td></tr>`).join("\n")}
<tr><th scope="row">It's one of our picks</th><td>${String(points.pick)}</td></tr>
<tr><th scope="row">It's official: published by the team behind the product</th><td>${String(points.official)}</td></tr>
<tr><th scope="row">Its repository changed in the last six months and has a licence GitHub recognises</th><td>${String(points.maintained)}</td></tr>
</tbody>
</table>
</div>
${example(catalogue)}
<p>“Best first” sorts by rating, then puts our picks ahead, then the repositories with more stars.</p>

<h3>What the rating can't tell you</h3>
<ul>
<li>Stars belong to the whole repository, not to one skill in it. A minor skill in a famous repository scores well.</li>
<li>New and specialist skills score lower, however good they are.</li>
<li>A high rating doesn't mean a skill is safe, or right for your work.</li>
</ul>

<h2 id="agents">How we say which agents a skill works with</h2>
<p>Skills share an open format, so most work in any agent that reads <code>SKILL.md</code>. We mark a skill “only” when it's for one agent's own features or settings, or needs that agent to run. We haven't tried every skill in every agent.</p>

<h2 id="ours">Our own skill</h2>
<p>This site's author made <a href="https://github.com/adrianeyre/review-loop">review-loop</a>. It's marked as ours, listed first among the code review picks, and rated by the same rules as everything else. Nobody pays to be listed.</p>

<h2 id="suggest">Suggest a skill</h2>
<p><a href="${issuesUrl}">Open an issue on GitHub</a> with a link to the repository, or add it yourself by following the <a href="${repositoryUrl}/blob/main/docs/adding-skills.md">guide to adding skills</a>.</p>`;
  },
};
