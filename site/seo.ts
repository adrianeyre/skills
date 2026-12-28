// What search engines and AI crawlers read besides the pages themselves:
// structured data, sitemap.xml, robots.txt and llms.txt.
import { type Catalogue, categories, picksIn, skillsIn } from "./catalogue.ts";
import { authorUrl, repositoryUrl, siteName, siteUrl } from "./config.ts";
import { escapeHtml } from "./html.ts";
import { agentLabel, type Skill, skillUrl } from "./skill.ts";

export const categoryUrl = (id: string) => `${siteUrl}/category/${id}/`;

/**
 * schema.org data for a page, ready for a script element. Our ratings stay
 * out of it: search engines take a rating here to be a review by a person.
 */
export function structuredData({
  title,
  description,
  url,
  skills,
  updated,
  crumbs = [],
}: {
  title: string;
  description: string;
  url: string;
  /** The skills it lists, if it does. */
  skills?: readonly Skill[];
  updated: string;
  /** The pages from the home page's child down to this one. */
  crumbs?: readonly { name: string; url: string }[];
}): string {
  const home = `${siteUrl}/`;
  const graph: object[] = [
    {
      "@type": "WebSite",
      "@id": `${home}#website`,
      url: home,
      name: siteName,
      alternateName: "Agent Skills",
      inLanguage: "en-GB",
      publisher: { "@id": `${home}#author` },
    },
    {
      "@type": skills === undefined ? "WebPage" : "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: "en-GB",
      dateModified: updated,
      isPartOf: { "@id": `${home}#website` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
      },
      ...(skills === undefined
        ? {}
        : { mainEntity: { "@id": `${url}#skills` } }),
    },
    {
      "@type": "Person",
      "@id": `${home}#author`,
      name: "Adrian Eyre",
      url: authorUrl,
    },
  ];
  if (skills !== undefined) {
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#skills`,
      name: title,
      numberOfItems: skills.length,
      itemListElement: skills.map((skill, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareSourceCode",
          name: skill.name,
          description: skill.description,
          url: skillUrl(skill),
          codeRepository: `https://github.com/${skill.repo}`,
        },
      })),
    });
  }
  if (crumbs.length > 0) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [{ name: "All skills", url: home }, ...crumbs].map(
        ({ name, url: item }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name,
          item,
        }),
      ),
    });
  }
  // Safe inside <script>: nothing in it can close the element.
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replaceAll("<", "\\u003c");
}

/** The sitemap: every page's path and the day it last changed. */
export function sitemapXml(
  pages: readonly { path: string; updated: string }[],
): string {
  const image = `<image:image><image:loc>${siteUrl}/og-image.png</image:loc></image:image>`;
  const urls = pages.map(
    ({ path, updated }) =>
      `<url><loc>${escapeHtml(siteUrl + path)}</loc><lastmod>${updated}</lastmod>${path === "/" ? image : ""}</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`;
}

export function robotsTxt(): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`;
}

/** Our picks in Markdown, for language models (llmstxt.org). */
export function llmsTxt(catalogue: Catalogue): string {
  const sections = categories.map(({ id, name }) => {
    const lines = picksIn(catalogue, id).map(
      (skill) =>
        `- [${skill.name}](${skillUrl(skill)}): ${skill.description} (${skill.repo}, ${agentLabel(skill)}, rated ${String(skill.rating)} out of 5)`,
    );
    return `## ${name}\n\n[All ${String(skillsIn(catalogue, id).length)} skills in this category](${categoryUrl(id)})\n\n${lines.join("\n")}\n`;
  });
  return `# ${siteName}

> A directory of ${String(catalogue.skills.length)} agent skills (SKILL.md folders) for Claude, Codex, Cursor, Gemini CLI, GitHub Copilot and other AI agents, rated out of 5. These are the ones we picked by hand. Last updated ${catalogue.updated}. Source: ${repositoryUrl}

- [How to install an agent skill](${siteUrl}/install/)
- [How we choose and rate skills](${siteUrl}/how-we-choose/)

${sections.join("\n")}`;
}
