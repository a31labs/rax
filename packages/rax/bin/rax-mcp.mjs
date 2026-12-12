#!/usr/bin/env node
// MCP server for Rax over stdio: newline-delimited JSON-RPC 2.0, no dependencies.
// Reads DESIGN.md and package.json next to this script, so answers match the installed version.
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import process from "node:process";

/* global URL */
const design = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8");
const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const DOCS = "https://rax.a31.at";
const PROTOCOLS = ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"];

const norm = (s) => s.toLowerCase().replace(/^@a31labs\/rax\//, "").replace(/[^a-z0-9]/g, "");
const firstSentence = (s) => (s.replace(/\s+/g, " ").trim().match(/^.+?(?<!\b(?:e\.g|i\.e))[.!?](?=\s|$)/) ?? [s.trim()])[0];

// ---- parse DESIGN.md into headings with their sections ----
const lines = design.split("\n");
const headings = [];
lines.forEach((l, i) => { const m = /^(#{1,6}) (.+)$/.exec(l); if (m) headings.push({ level: m[1].length, title: m[2].trim(), line: i }); });
const sectionOf = (h) => {
  const next = headings.find((o) => o.line > h.line && o.level <= h.level);
  return lines.slice(h.line, next ? next.line : lines.length).join("\n").trim();
};

// Sections whose docs pages or import names don't follow from the heading.
// ponytail: hand-kept; update when a doc page is added for one of these subpaths.
const SPECIAL = {
  chart: {
    names: ["ChartContainer", "ChartTooltip", "ChartTooltipContent"],
    aliases: ["area-chart", "bar-chart", "line-chart", "pie-chart", "radial-chart", "chart-tooltip", "Recharts"],
    docs: ["area-chart", "bar-chart", "line-chart", "pie-chart", "radial-chart", "chart-tooltip"],
  },
  "date-picker": { docs: ["date-picker", "date-range-picker", "time-input", "date-time-picker"] },
  link: { docs: [] }, // LinkProvider has no docs page of its own
};

let group = "";
const components = [];
for (const h of headings) {
  if (h.level === 3) group = h.title;
  if (h.level !== 4 || !h.title.includes("`@a31labs/rax/")) continue;
  const names = h.title.slice(0, h.title.indexOf("`")).replace(/,\s*$/, "").split(/,\s*|\s+and\s+/).map((s) => s.trim()).filter(Boolean);
  const subpaths = [...h.title.matchAll(/`@a31labs\/rax\/([\w-]+)`/g)].map((m) => m[1]);
  const special = SPECIAL[subpaths[0]] ?? {};
  // one subpath per name (Checkbox, Radio) pairs them; otherwise every name comes from the one subpath
  const imports = names.length === subpaths.length && subpaths.length > 1
    ? names.map((n, i) => `import { ${n} } from "@a31labs/rax/${subpaths[i]}";`)
    : [`import { ${(special.names ?? names).join(", ")} } from "@a31labs/rax/${subpaths[0]}";`];
  const docs = special.docs ?? subpaths;
  const section = sectionOf(h);
  components.push({
    names, subpaths, group, imports, section,
    body: section.split("\n").slice(1).join("\n").trim(),
    keys: new Set([...names, ...subpaths, ...(special.aliases ?? []), ...docs].map(norm)),
    docs: docs.map((s) => `${DOCS}/components/${s}.md`),
  });
}

// the first sentence that says what the component is for, skipping a leading props list
const about = (body) => {
  const all = body.replace(/\s+/g, " ").trim(), first = firstSentence(all);
  const rest = all.slice(first.length).trim();
  return /^(Props:|Native input props)/.test(first) && rest ? firstSentence(rest) : first;
};
const summary = (c) => ({ names: c.names, imports: c.imports, group: c.group, summary: about(c.body) });
const closeMatches = (q) => {
  const n = norm(q);
  return components.filter((c) => [...c.keys].some((k) => n && (k.includes(n) || n.includes(k) || k.slice(0, 3) === n.slice(0, 3)))).flatMap((c) => c.names);
};

// ---- tools ----
const text = (t, isError = false) => ({ content: [{ type: "text", text: t }], ...(isError && { isError }) });
const str = (description) => ({ type: "string", description });

const tools = {
  list_components: {
    description: "List every Rax (@a31labs/rax) component: its exported name(s), the import line, its group (Primitives, Patterns, Charts, Date and time) and the first sentence of its rules. Call this first to see what exists before building UI; then call get_component for the full rules of the ones you use.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    run: () => text(JSON.stringify(components.map(summary), null, 2)),
  },
  get_component: {
    description: "Get one Rax component's full rules from DESIGN.md (props, variants, behaviour, accessibility), its import line, and the URL of its docs page in markdown with a usage snippet. Matching ignores case and punctuation: \"DataTable\", \"data-table\" and \"@a31labs/rax/data-table\" all work. Read this before using a component.",
    inputSchema: { type: "object", properties: { name: str("Component name or import subpath, e.g. \"DataTable\", \"date-picker\", \"@a31labs/rax/menu\".") }, required: ["name"], additionalProperties: false },
    run: ({ name }) => {
      if (typeof name !== "string" || !name.trim()) return text("`name` must be a non-empty string.", true);
      const c = components.find((x) => x.keys.has(norm(name)));
      if (!c) {
        const close = closeMatches(name);
        return text(`No Rax component matches "${name}".${close.length ? ` Close matches: ${close.join(", ")}.` : ""} Call list_components for the full list, or search_components to search by feature.`, true);
      }
      const docs = c.docs.length ? `Docs with usage snippet:\n${c.docs.join("\n")}` : `No docs page of its own; see ${DOCS}/llms.txt`;
      return text(`${c.imports.join("\n")}\n\n${docs}\n\n${c.section}`);
    },
  },
  search_components: {
    description: "Search Rax components by words that appear in their names or rules, e.g. \"sortable table\", \"date range\", \"copy to clipboard\", \"toast\". Returns the best matches (name, import line, first sentence), ranked with name hits first. Use it when you know what you need but not which component provides it.",
    inputSchema: { type: "object", properties: { query: str("Words to look for, e.g. \"multi select tags\".") }, required: ["query"], additionalProperties: false },
    run: ({ query }) => {
      const words = typeof query === "string" ? query.toLowerCase().split(/\W+/).filter((w) => w.length > 1) : [];
      if (!words.length) return text("`query` needs at least one word.", true);
      const scored = components.map((c) => {
        const head = [...c.names, ...c.subpaths].join(" ").toLowerCase(), body = c.body.toLowerCase();
        let score = 0;
        for (const w of words) score += (head.includes(w) ? 10 : 0) + Math.min(body.split(w).length - 1, 5);
        return { c, score };
      }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 10);
      if (!scored.length) return text(`No Rax component mentions "${query}". Call list_components to browse.`);
      return text(JSON.stringify(scored.map(({ c }) => summary(c)), null, 2));
    },
  },
  get_design_rules: {
    description: "Get the Rax design rules from DESIGN.md: the whole file, or one section by heading, e.g. \"Setup\", \"Foundations\", \"Colour roles\", \"Typography\", \"Interaction rules\", \"Migrating an existing app\". Use it for theming, tokens, layout and accessibility rules that apply across components.",
    inputSchema: { type: "object", properties: { section: str("Optional `##` or `###` heading name. Omit for the whole file.") }, additionalProperties: false },
    run: ({ section } = {}) => {
      if (section == null || section === "") return text(design);
      if (!norm(String(section))) return text(`No section "${section}". Pass a heading name, or omit section for the whole file.`, true);
      const top = headings.filter((h) => h.level === 2 || h.level === 3);
      const h = top.find((x) => norm(x.title) === norm(String(section))) ?? top.find((x) => norm(x.title).includes(norm(String(section))));
      if (!h) return text(`No section "${section}". Sections: ${top.map((x) => x.title).join(", ")}.`, true);
      return text(sectionOf(h));
    },
  },
};

// ---- JSON-RPC over stdio ----
const send = (msg) => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", ...msg }) + "\n");
// null prototype, so method and tool names like "toString" or "constructor" never hit Object.prototype
const handlers = Object.assign(Object.create(null), {
  initialize: (p) => ({
    protocolVersion: PROTOCOLS.includes(p?.protocolVersion) ? p.protocolVersion : PROTOCOLS.at(-1), // unknown version: answer with the latest this server speaks
    capabilities: { tools: {} },
    serverInfo: { name: "rax", version },
    instructions: "Rax (@a31labs/rax) design system. Call list_components or search_components to find a component, get_component before using it, get_design_rules for setup and theming.",
  }),
  ping: () => ({}),
  "tools/list": () => ({ tools: Object.entries(tools).map(([name, { description, inputSchema }]) => ({ name, description, inputSchema })) }),
  "tools/call": (p) => {
    const tool = Object.hasOwn(tools, p?.name) ? tools[p.name] : undefined;
    if (!tool) throw Object.assign(new Error(`Unknown tool: ${p?.name}. Tools: ${Object.keys(tools).join(", ")}`), { code: -32602 });
    return tool.run(p.arguments ?? {});
  },
});

/** The reply to one message, or undefined for notifications and client responses. */
function reply(msg) {
  if (!msg || typeof msg !== "object" || Array.isArray(msg)) return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid Request" } };
  const isRequest = msg.id !== undefined && msg.id !== null && typeof msg.method === "string";
  if (!isRequest) return undefined; // notifications (notifications/initialized, cancelled, ...) and responses get no reply
  const handler = handlers[msg.method];
  if (!handler) return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: `Method not found: ${msg.method}` } };
  try { return { jsonrpc: "2.0", id: msg.id, result: handler(msg.params) }; } catch (e) { return { jsonrpc: "2.0", id: msg.id, error: { code: e.code ?? -32603, message: e.message } }; }
}

createInterface({ input: process.stdin }).on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ id: null, error: { code: -32700, message: "Parse error" } }); }
  if (!Array.isArray(msg)) { const r = reply(msg); return r && send(r); }
  // a batch (protocol 2025-03-26): one array back, without the notifications; an empty batch is invalid
  const out = msg.length ? msg.map(reply).filter(Boolean) : [reply(null)];
  if (out.length) process.stdout.write(JSON.stringify(out) + "\n");
});
