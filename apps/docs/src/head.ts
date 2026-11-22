import { href, type Route } from "./registry";

export const SITE_TITLE = "Rax: calm React components for data-heavy apps";
export const SITE_DESCRIPTION = "Rax is a small React 19 system with flat surfaces, strong contrast and one accent you choose, in light and dark.";

/** Title, description and path of a route; path is null for the 404 page. */
export function meta({ page, notFound }: Route) {
  if (notFound) return { title: "Page not found · Rax", description: "This page does not exist. Start from the Rax components.", path: null };
  return page ? { title: `${page.title} · Rax`, description: page.description, path: href(page) } : { title: SITE_TITLE, description: SITE_DESCRIPTION, path: href(null) };
}

/** Markdown twin of a route, e.g. /components/button.md, /index.md for the start page. */
export const markdownPath = (path: string) => (path.endsWith("/") ? `${path}index.md` : `${path}.md`);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The per-route head tags. URLs are absolute only when the site URL is known. */
export function headTags(route: Route, site = "") {
  const m = meta(route);
  const abs = (p: string) => site.replace(/\/$/, "") + p;
  const tags: [string, string, string][] = [
    ["meta", "name=\"description\"", m.description],
    ["meta", "property=\"og:type\"", "website"],
    ["meta", "property=\"og:site_name\"", "Rax"],
    ["meta", "property=\"og:title\"", m.title],
    ["meta", "property=\"og:description\"", m.description],
    ["meta", "name=\"twitter:card\"", "summary_large_image"],
    ["meta", "name=\"twitter:title\"", m.title],
    ["meta", "name=\"twitter:description\"", m.description],
  ];
  if (m.path === null) tags.push(["meta", "name=\"robots\"", "noindex"]);
  else tags.push(["link", "rel=\"alternate\" type=\"text/markdown\"", markdownPath(m.path)]);
  if (site && m.path !== null) tags.push(["link", "rel=\"canonical\"", abs(m.path)], ["meta", "property=\"og:url\"", abs(m.path)]);
  if (site) tags.push(["meta", "property=\"og:image\"", abs(href(null) + "og.png")], ["meta", "name=\"twitter:image\"", abs(href(null) + "og.png")]);
  const out = [`<title>${esc(m.title)}</title>`, ...tags.map(([el, key, v]) => `<${el} ${key} ${el === "link" ? "href" : "content"}="${esc(v)}" />`)];
  if (site && !route.page && !route.notFound) {
    const ld = { "@context": "https://schema.org", "@type": "WebSite", name: "Rax", url: abs(m.path!), description: m.description };
    out.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  }
  return out.join("\n    ");
}

/** Keeps the prerendered head in step after client-side navigation. */
export function applyHead(route: Route) {
  const m = meta(route);
  document.title = m.title;
  const set = (sel: string, attr: string, v: string) => document.head.querySelector(sel)?.setAttribute(attr, v);
  for (const sel of ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]']) set(sel, "content", m.description);
  for (const sel of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) set(sel, "content", m.title);
  if (m.path === null) return;
  const site = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (site) { const url = new URL(m.path, site.href).href; site.href = url; set('meta[property="og:url"]', "content", url); }
  set('link[rel="alternate"][type="text/markdown"]', "href", markdownPath(m.path));
}
