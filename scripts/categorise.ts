// Files a skill under a category by the words in its name, then in its
// description. Used for repositories that cover many subjects; the rest name
// a category in data/sources.json.

/** In order: the first that matches wins, so the more specific come first. */
const words: readonly (readonly [string, RegExp])[] = [
  [
    "security",
    /secur|vulnerab|threat|pentest|owasp|exploit|malware|secrets?\b|gdpr|hipaa|compliance|forensic|sast\b/,
  ],
  [
    "marketing",
    /\bseo\b|marketing|copywrit|advert|\bads?\b|campaign|newsletter|social[- ]media|brand voice|growth/,
  ],
  [
    "creative",
    /video|remotion|\bgames?\b|godot|unity|unreal|\bart\b|music|audio|podcast|speech|image[- ]gen|photo|blender|3d\b|animation studio|lottie/,
  ],
  [
    "documents",
    /\bpdf|docx|pptx|xlsx|slides?\b|presentation|spreadsheet|\bdocs?\b|documentation|readme|diagram|mermaid|excalidraw|notion|obsidian|writing|changelog|translat|google-drive|gmail|outlook|sharepoint|\bword\b|excel\b/,
  ],
  [
    "design",
    /design[- ]system|\bui\b|\bux\b|figma|canva|accessib|a11y|wcag|typograph|visual design|web-design|mockup|wireframe|css\b|tailwind|shadcn/,
  ],
  [
    "testing",
    /\btest|\btdd\b|playwright|cypress|debug|\bqa\b|e2e|jest|vitest|pytest|junit|crash|profil|troubleshoot|browser/,
  ],
  [
    "code-review",
    /code[- ]review|\breview|refactor|clean[- ]code|lint|simplif|code[- ]quality|tech(nical)?[- ]debt/,
  ],
  [
    "ai",
    /\bllm|\bmcp\b|\brag\b|prompt|embedding|langchain|langgraph|openai|gemini|claude|anthropic|copilot|codex|machine[- ]learning|\bml\b|fine[- ]tun|\bagents?\b|\bagentic|skill-|hugging|model/,
  ],
  [
    "cloud",
    /\baws\b|azure|\bgcp\b|google cloud|cloudflare|vercel|netlify|kubernetes|k8s|\bhelm\b|docker|container|terraform|bicep|pulumi|devops|ci\/cd|\bci\b|github[- ]actions|deploy|monitor|observab|prometheus|grafana|incident|\bsre\b|serverless|infrastructure|linux|datadog|sentry/,
  ],
  [
    "data",
    /\bsql|postgres|mysql|mongo|redis|sqlite|database|\bdata\b|dataset|analytics|dbt\b|spark|snowflake|bigquery|warehouse|pandas|jupyter|power[- ]?bi|visuali[sz]ation|\betl\b|airtable/,
  ],
  [
    "web-mobile",
    /react|next\.?js|\bvue|nuxt|angular|svelte|frontend|front-end|html|\bios\b|macos|android|swift|flutter|expo\b|mobile|wordpress|shopify|web app|website|responsive|chrome extension|electron|astro\b/,
  ],
  [
    "business",
    /product manag|\bprd\b|roadmap|stakeholder|sales|\bcrm\b|customer|financ|invoice|legal|contract|recruit|\bhr\b|hiring|pricing|market research|startup|investor|business|salesforce|hubspot|accounting|account|supplier|manufactur|okr/,
  ],
  [
    "research",
    /research|scientif|literature|citation|academic|paper|bio|chem|protein|genom|clinical|statistic|hypothes|teach|tutor|learn/,
  ],
  [
    "workflow",
    /plan|spec\b|spec-|workflow|\bgit\b|commit|pull request|\bpr\b|branch|issue|ticket|jira|linear|brainstorm|handoff|project manag|task|meeting|slack|calendar|github/,
  ],
  [
    "backend",
    /\bapi|graphql|grpc|backend|back-end|python|django|fastapi|flask|golang|\bgo\b|rust|java\b|kotlin|spring|\.net|dotnet|c#|csharp|c\+\+|php|laravel|ruby|rails|node\.?js|typescript|javascript|microservice|architect|payment|stripe|auth|email|pattern|sdk/,
  ],
];

export function categorise(name: string, description: string): string {
  const spaced = `${name} ${name.replaceAll("-", " ")}`.toLowerCase();
  const start = description.toLowerCase().slice(0, 160);
  for (const text of [spaced, start, description.toLowerCase()]) {
    const match = words.find(([, pattern]) => pattern.test(text));
    if (match !== undefined) return match[0];
  }
  return "backend";
}
