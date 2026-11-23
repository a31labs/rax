// Build-time entry: renders every route to static HTML plus the markdown, llms.txt, sitemap and robots files.
import { renderToString } from "react-dom/server";
import design from "../../../packages/rax/DESIGN.md?raw";
import pkg from "../../../packages/rax/package.json";
import { App } from "./App";
import { CodeSink } from "./ComponentPage";
import { headTags, markdownPath, meta, SITE_DESCRIPTION, SITE_TITLE } from "./head";
import { BASE, type DocPage, GROUPS, HomeCatalog, href, pages, routes, SECTIONS, type Route } from "./registry";

const exportsOf = new Set(Object.keys(pkg.exports));
/** The package entry a component page documents, e.g. @a31labs/rax/button. */
export function importPath(p: DocPage): string | null {
  if (p.section !== "components") return null;
  const mod = exportsOf.has(`./${p.slug}`) ? p.slug : p.group === "Charts" ? "chart" : /date|time-input/.test(p.slug) ? "date-picker" : null;
  return mod && `@a31labs/rax/${mod}`;
}

/** A DESIGN.md section: from the heading that matches to the next heading of the same or higher level. */
function designSection(match: (heading: string) => boolean): string {
  const lines = design.split("\n");
  const start = lines.findIndex((l) => /^#+ /.test(l) && match(l));
  if (start < 0) return "";
  const level = lines[start]!.match(/^#+/)![0].length;
  const end = lines.findIndex((l, i) => i > start && /^#+ /.test(l) && l.match(/^#+/)![0].length <= level);
  return lines.slice(start + 1, end < 0 ? undefined : end).join("\n").trim();
}

const rules = routes.find((p) => p?.slug === "rules")!;

function markdown(page: DocPage | null, code: string | undefined, url: (p: string) => string): string {
  const m = meta({ page });
  if (!page) {
    return `# ${SITE_TITLE}\n\n${SITE_DESCRIPTION}\n\n## Install\n\n\`\`\`sh\npnpm add @a31labs/rax react react-dom lucide-react\n\`\`\`\n\n` +
      `\`\`\`css\n@import "@a31labs/rax/styles.css";\n\`\`\`\n\nEach component has its own entry, such as \`@a31labs/rax/button\`. The full rules are at ${url(markdownPath(href(rules)))}.\n`;
  }
  const out = [`# ${page.title}`, page.description];
  const imp = importPath(page);
  if (imp) out.push(`Import from \`${imp}\`.`);
  if (code) out.push(`## Usage\n\n\`\`\`tsx\n${code}\n\`\`\``);
  if (imp) { const rules = designSection((h) => h.includes(`\`${imp}\``)); if (rules) out.push(`## Rules\n\n${rules}`); }
  if (page.slug === "rules") out.push(design.replace(/^# .*\n/, "").trim());
  if (page.slug === "mcp") out.push(designSection((h) => h === "## AI assistants and MCP"));
  if (page.slug === "all") {
    const link = (p: DocPage) => `- [${p.title}](${url(markdownPath(href(p)))}): ${p.description}`;
    out.push(...GROUPS.filter((g) => g !== "Overview").map((g) => `## ${g}\n\n${pages.filter((p) => p.section === "components" && p.group === g).map(link).join("\n")}`));
  }
  if (page.slug === "tokens") out.push(`## Foundations\n\n${designSection((h) => h === "## Foundations")}`);
  out.push(`Page: ${url(m.path!)}`);
  return out.join("\n\n") + "\n";
}
/** Loads every lazy page; call once before `render` or `site`, which render synchronously. */
export const preload = () => Promise.all([...pages.map((p) => p.Component.preload()), HomeCatalog.preload()]);

/** Renders one route to HTML and captures its code snippet. */
export function render(route: Route) {
  let code: string | undefined;
  const html = renderToString(<CodeSink value={(c) => { code = c; }}><App route={route} /></CodeSink>);
  return { html, code };
}

/**
 * Every generated file, keyed by its path in dist. `template` is the built index.html.
 * Without `site`, URLs stay relative and there is no canonical, og:url or sitemap.
 */
export function site(template: string, site = ""): Record<string, string> {
  site = site.replace(/\/$/, "");
  const url = (p: string) => site + p;
  const page = (route: Route, html: string) =>
    template.replace(/<title>.*?<\/title>/, headTags(route, site)).replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  const files: Record<string, string> = {};
  const docs: string[] = [];
  for (const p of routes) {
    const { html, code } = render({ page: p });
    const path = href(p).slice(BASE.length);
    files[path ? `${path}/index.html` : "index.html"] = page({ page: p }, html);
    const md = markdown(p, code, url);
    files[markdownPath(href(p)).slice(BASE.length)] = md;
    docs.push(md);
  }
  files["404.html"] = page({ page: null, notFound: true }, render({ page: null, notFound: true }).html);
  const link = (p: DocPage | null) => `- [${p ? p.title : "Overview"}](${url(markdownPath(href(p)))}): ${meta({ page: p }).description}`;
  files["llms.txt"] = [`# Rax`, `> ${SITE_DESCRIPTION}`,
    "Each page below is available as markdown with a title, description, import path, a usage snippet and the design rules that apply. `llms-full.txt` holds all of them in one file.",
    `## Overview\n\n${link(null)}`,
    ...SECTIONS.map((s) => `## ${s.label}\n\n${routes.filter((p) => p?.section === s.id).map(link).join("\n")}`),
  ].join("\n\n") + "\n";
  files["llms-full.txt"] = docs.join("\n---\n\n");
  files["robots.txt"] = `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${url(BASE)}sitemap.xml\n` : ""}`;
  if (site) {
    files["sitemap.xml"] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((p) => `  <url><loc>${url(href(p))}</loc></url>`).join("\n")}\n</urlset>\n`;
  }
  return files;
}
