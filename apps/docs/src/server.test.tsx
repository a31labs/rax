// @vitest-environment node
import { expect, test } from "vitest";
import { importPath, site } from "./server";
import { pages, routes } from "./registry";

const template = '<html><head><title>Rax</title></head><body><div id="root"></div></body></html>';
const withSite = site(template, "https://docs.example.test/");
const without = site(template);
const html = Object.entries(withSite).filter(([f]) => f.endsWith("index.html"));
const pick = (s: string, re: RegExp) => s.match(re)?.[1];

test("every route is prerendered with a unique title, description and canonical", () => {
  expect(html).toHaveLength(routes.length);
  const titles = html.map(([, s]) => pick(s, /<title>(.*?)<\/title>/));
  const descriptions = html.map(([, s]) => pick(s, /name="description" content="(.*?)"/));
  expect(new Set(titles).size).toBe(routes.length);
  expect(new Set(descriptions).size).toBe(routes.length);
  expect(withSite["components/button/index.html"]).toContain('<link rel="canonical" href="https://docs.example.test/components/button" />');
  expect(withSite["components/button/index.html"]).toMatch(/<div id="root">.*<h1>Button<\/h1>/s);
  // exactly one h1 per page, demo PageHeaders included (they render at level 2)
  for (const [, s] of html) expect(s.match(/<h1[\s>]/g)).toHaveLength(1);
});

test("sitemap lists every route only when the site URL is known", () => {
  for (const p of routes) expect(withSite["sitemap.xml"]).toContain(`<loc>https://docs.example.test/${p ? `${p.section}/${p.slug}` : ""}</loc>`);
  expect(withSite["robots.txt"]).toContain("Sitemap: https://docs.example.test/sitemap.xml");
  expect(without["sitemap.xml"]).toBeUndefined();
  expect(without["robots.txt"]).toBe("User-agent: *\nAllow: /\n");
  expect(without["index.html"]).not.toContain("canonical");
  expect(without["404.html"]).toContain('content="noindex"');
});

test("llms.txt links every page's markdown, and each markdown file exists", () => {
  for (const p of pages) {
    const md = `${p.section}/${p.slug}.md`;
    expect(without["llms.txt"]).toContain(`(/${md})`);
    expect(without[md]).toContain(`# ${p.title}\n\n${p.description}`);
    expect(without["llms-full.txt"]).toContain(`# ${p.title}\n`);
  }
  expect(without["components/button.md"]).toContain("```tsx\n<Button");
  expect(without["foundations/rules.md"]).toContain("## Interaction rules");
});

test("every component page names an import path the package exports", () => {
  for (const p of pages) if (p.section === "components" && p.group !== "Overview") expect(importPath(p), p.slug).toMatch(/^@a31labs\/rax\/[a-z-]+$/);
});

test("the start page carries WebSite structured data only when the site URL is known", () => {
  expect(withSite["index.html"]).toContain('<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebSite","name":"Rax","url":"https://docs.example.test/"');
  expect(withSite["components/button/index.html"]).not.toContain("ld+json");
  expect(without["index.html"]).not.toContain("ld+json");
});
