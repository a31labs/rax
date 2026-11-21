// Copies src/styles/** and src/*/*.css into dist, keeping relative paths.
import { cpSync, readdirSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
/* global URL */
const pkg = new URL("..", import.meta.url).pathname;
const src = `${pkg}src`, dist = `${pkg}dist`;
cpSync(`${src}/styles`, dist, { recursive: true });
// component CSS sits next to styles.css in dist, so "../button/x.css" becomes "./button/x.css"
writeFileSync(`${dist}/styles.css`, readFileSync(`${dist}/styles.css`, "utf8").replaceAll('"../', '"./'));
for (const d of readdirSync(src, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "styles"))
  for (const f of readdirSync(`${src}/${d.name}`).filter((f) => f.endsWith(".css"))) {
    mkdirSync(`${dist}/${d.name}`, { recursive: true });
    cpSync(`${src}/${d.name}/${f}`, `${dist}/${d.name}/${f}`);
  }
