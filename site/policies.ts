// The text behind the footer's buttons. Each opens in a dialog, under the
// dialog's own h2, so headings here start at h3.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import { issuesUrl } from "./config.ts";
import { escapeHtml } from "./html.ts";

const newTab = '<span class="visually-hidden"> (opens in a new tab)</span>';
const issueLink = `<a href="${issuesUrl}" target="_blank" rel="noopener noreferrer">open an issue on GitHub${newTab}</a>`;

/**
 * CHANGELOG.md, which semantic-release writes, as HTML. Its title goes (the
 * dialog has one), its headings move down a level, and any raw HTML in a
 * commit message is shown as text.
 */
export function changelogHtml(markdown: string): string {
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        // Releases are `##` and sections `###`, but a minor release can come
        // out as `#`: every release is an h3 and every section an h4.
        const level = depth <= 2 ? 3 : 4;
        return `<h${String(level)}>${this.parser.parseInline(tokens)}</h${String(level)}>\n`;
      },
      html: ({ text }) => escapeHtml(text),
    },
  });
  return marked.parse(markdown.replace(/^# Changelog\s*\n/, ""), {
    async: false,
  });
}

function changelog(): string {
  const file = join(import.meta.dirname, "..", "CHANGELOG.md");
  return existsSync(file)
    ? changelogHtml(readFileSync(file, "utf8"))
    : "<p>Nothing has been released yet. The first release will be listed here.</p>";
}

export interface FooterDialog {
  readonly id: string;
  readonly label: string;
  readonly html: string;
}

export const policies: readonly FooterDialog[] = [
  {
    id: "privacy",
    label: "Privacy Policy",
    html: `
<p class="updated">Last updated: December 2026</p>
<h3>What this site collects</h3>
<p>Nothing. There are no accounts, forms that send anything, analytics, adverts or tracking. Searching and filtering happen in your browser. If you change a setting or the width of the menu, your browser remembers it, and it isn't sent to us. Fonts and images come from this site, not from other companies.</p>
<p>Your search and filters are added to the page's address so you can share or bookmark them. If you reload the page or open a link like that, the address, including the search, goes to the companies that host the site.</p>
<h3>Who else is involved</h3>
<p>The site is hosted on GitHub Pages and delivered through Cloudflare. Like any web host, they receive your IP address and browser details when you load a page, and may keep them in their logs. Their own policies apply:</p>
<ul>
<li><a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">GitHub's privacy statement${newTab}</a></li>
<li><a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare's privacy policy${newTab}</a></li>
</ul>
<h3>Links to other sites</h3>
<p>Every skill links to GitHub, which has its own privacy policy.</p>
<h3>Questions</h3>
<p>Please ${issueLink}. Issues are public, so leave out anything personal.</p>`,
  },
  {
    id: "terms",
    label: "Terms and Conditions",
    html: `
<p class="updated">Last updated: December 2026</p>
<h3>Using this site</h3>
<p>This site is a free list of agent skills made by other people. By using it, you agree to these terms.</p>
<h3>The skills aren't ours</h3>
<p>Apart from review-loop, which is by this site's author, the skills belong to their own authors and have their own licences. Being listed here doesn't mean an author endorses this site.</p>
<h3>Check before you install</h3>
<p>A skill is a set of instructions, and sometimes code, that your agent runs with your permissions. We choose which publishers to list, but we haven't audited their skills' code, and it can change at any time. A rating isn't a safety check. Read a skill before you install it: what you run is your responsibility.</p>
<h3>No warranty</h3>
<p>The site is provided as it is, without warranty of any kind. As far as the law allows, its author isn't liable for any loss that comes from using it or a skill it lists.</p>
<h3>Names and trademarks</h3>
<p>Claude, Codex, Cursor, Gemini, GitHub Copilot and other names belong to their owners. They're used here only to say what a skill works with.</p>
<h3>Changes</h3>
<p>These terms can change. The date above says when they last did.</p>`,
  },
  {
    id: "cookies",
    label: "Cookie Policy",
    html: `
<p class="updated">Last updated: December 2026</p>
<h3>This site doesn't set cookies</h3>
<p>There's nothing to accept or refuse. Light or dark mode follows your device unless you choose one in the <a href="/settings/">settings</a>.</p>
<h3>What your browser stores</h3>
<p>If you change a setting or the width of the menu, the site saves it in your browser's local storage, so it's the same on your next visit:</p>
<ul>
<li><strong>Names:</strong> <code>mode</code>, <code>theme</code>, <code>motion</code>, <code>sort</code>, <code>links</code> and <code>menu-width</code></li>
<li><strong>What they hold:</strong> the choice you made, and nothing about you</li>
<li><strong>How long they stay:</strong> until you change back, reset all settings, or clear this site's data in your browser</li>
</ul>
<p>Each is only saved because you chose it. It never leaves your browser, and nobody else can read it.</p>
<h3>Cookies from the host</h3>
<p>The site is delivered through Cloudflare, which can set a strictly necessary security cookie if it needs to tell visitors from bots. <a href="https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/" target="_blank" rel="noopener noreferrer">Cloudflare lists its cookies${newTab}</a>.</p>`,
  },
  {
    id: "accessibility",
    label: "Accessibility",
    html: `
<p class="updated">Last reviewed: December 2026</p>
<p>This site is built to meet the Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA.</p>
<h3>What that means here</h3>
<ul>
<li><strong>Keyboard:</strong> everything works without a mouse, focus is always visible, and a skip link leads each page.</li>
<li><strong>Screen readers:</strong> pages have landmarks and ordered headings, and the number of matching skills is announced as you search.</li>
<li><strong>Colour:</strong> text has at least 4.5:1 contrast, and controls and focus outlines at least 3:1, in every theme, light and dark. Nothing relies on colour alone.</li>
<li><strong>Zoom:</strong> pages reflow at 400% zoom without scrolling sideways, and the header, filters and footer stop sticking when the window is short.</li>
<li><strong>Target size:</strong> controls are at least 24 by 24 pixels.</li>
<li><strong>Dragging:</strong> the menu's edge can also be moved with the arrow keys, or clicked to switch between narrow and wide.</li>
<li><strong>Motion:</strong> the demo on the home page plays once and has a button to stop it. If your device or your settings ask for reduced motion, it shows a still picture instead.</li>
</ul>
<h3>How it's checked</h3>
<p>Every change is tested with the axe-core accessibility engine in light and dark, along with keyboard use, focus and reflow in a real browser. Automatic checks can't find every problem, and the site hasn't had an independent audit.</p>
<h3>Tell us about a problem</h3>
<p>If something is hard to use, please ${issueLink}. Say what you were trying to do, and which browser and assistive technology you use.</p>`,
  },
];

/** Everything the footer opens; the version's changelog comes first. */
export function footerDialogs(): FooterDialog[] {
  return [
    { id: "changelog", label: "Changelog", html: changelog() },
    ...policies,
  ];
}
