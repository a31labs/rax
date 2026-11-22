// Runs after `vite build` and `vite build --ssr`: writes the prerendered pages and the SEO and AI files into dist.
/* global process, console */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssr = join(root, "dist-ssr");
const siteUrl = process.env.DOCS_SITE_URL ?? "";
if (siteUrl && !/^https?:\/\/[^/]+/.test(siteUrl)) throw new Error(`DOCS_SITE_URL must be an absolute http(s) URL, got "${siteUrl}"`);
if (!siteUrl) console.warn("\x1b[33mwarning: DOCS_SITE_URL is not set, so there is no canonical URL, og:url, og:image or sitemap. Set it to the public origin, e.g. DOCS_SITE_URL=https://docs.example.com\x1b[0m");

const { preload, site } = await import(pathToFileURL(join(ssr, "server.js")).href);
await preload();
const files = site(readFileSync(join(dist, "index.html"), "utf8"), siteUrl);
for (const [path, content] of Object.entries(files)) {
  mkdirSync(dirname(join(dist, path)), { recursive: true });
  writeFileSync(join(dist, path), content);
}
rmSync(ssr, { recursive: true, force: true });
console.log(`prerendered ${Object.keys(files).length} files into dist`);
