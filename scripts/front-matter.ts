// Reads what the list needs from a SKILL.md: the `name`, `description`
// and `compatibility` in its YAML front matter. Those are one-line or block strings in every
// skill, so this reads just that much YAML.

export function frontMatter(text: string): {
  name?: string;
  description?: string;
  compatibility?: string;
} {
  const matter = /^\uFEFF?\s*---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
  if (matter === undefined) return {};
  const lines = matter.split(/\r?\n/);
  const value = (key: string): string | undefined => {
    const start = lines.findIndex((line) => line.startsWith(`${key}:`));
    if (start === -1) return undefined;
    const parts = [(lines[start] ?? "").slice(key.length + 1)];
    // Indented lines carry the value on.
    for (const line of lines.slice(start + 1)) {
      if (!/^\s+\S|^\s*$/.test(line)) break;
      parts.push(line);
    }
    let joined = parts
      .join(" ")
      .replace(/^\s*[>|][+-]?\d?\s/, "")
      .replace(/\s+/g, " ")
      .trim();
    const quote = joined[0];
    if ((quote === '"' || quote === "'") && joined.endsWith(quote)) {
      joined = joined.slice(1, -1);
      joined =
        quote === '"'
          ? joined.replace(/\\(["\\])/g, "$1").replace(/\\n/g, " ")
          : joined.replaceAll("''", "'");
    }
    return joined;
  };
  const name = value("name");
  const description = value("description");
  const compatibility = value("compatibility");
  return {
    ...(name === undefined ? {} : { name }),
    ...(description === undefined ? {} : { description }),
    ...(compatibility === undefined ? {} : { compatibility }),
  };
}

const longest = 200;

/**
 * The start of a description: as many whole sentences as fit in 200
 * characters, without Markdown, or its first words if even one is too long.
 */
export function firstSentences(description: string): string {
  const text = description
    // Invisible characters can hide instructions from a reader.
    .replace(/[\p{Cc}\p{Cf}\p{Co}]/gu, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/\*\*|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
  let short = "";
  for (const { segment } of new Intl.Segmenter("en", {
    granularity: "sentence",
  }).segment(text)) {
    if ((short + segment).trimEnd().length > longest) break;
    short += segment;
  }
  if (short !== "") return short.trim();
  const cut = text.slice(0, longest - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:(–—-]+$/, "")}…`;
}
