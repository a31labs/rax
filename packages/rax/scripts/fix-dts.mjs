// tsc writes relative imports in .d.ts files without extensions ("./button"); node16/nodenext consumers need "./button.js"
// or "./button/index.js". Rewrites every relative specifier in dist to the file that exists next to it.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/* global URL */
const dist = new URL("../dist/", import.meta.url).pathname;
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : e.name.endsWith(".d.ts") ? [join(d, e.name)] : []));

for (const file of files(dist)) {
  const src = readFileSync(file, "utf8");
  const out = src.replace(/(from\s+|import\()(["'])(\.{1,2}\/[^"']+?)\2/g, (m, lead, q, spec) => {
    if (/\.(js|css)$/.test(spec)) return m;
    const base = join(dirname(file), spec);
    if (existsSync(`${base}.d.ts`)) return `${lead}${q}${spec}.js${q}`;
    if (existsSync(join(base, "index.d.ts"))) return `${lead}${q}${spec}/index.js${q}`;
    throw new Error(`${file}: cannot resolve ${spec}`);
  });
  if (out !== src) writeFileSync(file, out);
}
