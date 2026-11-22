// @vitest-environment node
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

const read = (f: string) => readFileSync(join(process.cwd(), f), "utf8"); // vitest runs from apps/docs

test("the nginx CSP allows exactly the inline scripts in index.html", () => {
  const inline = [...read("index.html").matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => `'sha256-${createHash("sha256").update(m[1]!).digest("base64")}'`);
  const csp = read("nginx.conf").match(/Content-Security-Policy "([^"]+)"/)![1]!;
  const allowed = csp.match(/'sha256-[^']+'/g) ?? [];
  expect(allowed.sort()).toEqual(inline.sort());
});

test("location blocks do not use add_header, which would drop the security headers for them", () => {
  const conf = read("nginx.conf");
  for (const block of conf.match(/location [^{]+\{[^}]*\}/g)!) expect(block).not.toContain("add_header");
});
