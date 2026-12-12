// @vitest-environment node
import { Linter } from "eslint";
import { expect, test } from "vitest";
import rax from "../eslint.js";

const linter = new Linter({ configType: "flat" });
const lint = (code: string) =>
  linter
    .verify(code, [...rax, { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } }], "app.jsx")
    .map((m) => `${m.severity === 2 ? "error" : "warn"} ${m.ruleId}`);

test("flags raw colours, palette classes and wrapped Base UI imports as errors", () => {
  expect(lint(`const a = "#ff0000";`)).toEqual(["error no-restricted-syntax"]);
  expect(lint("const a = `color: rgb(0 0 0)`;")).toEqual(["error no-restricted-syntax"]);
  expect(lint(`const a = "oklch(0.5 0.2 258)";`)).toEqual(["error no-restricted-syntax"]);
  expect(lint(`const a = <div className="p-2 bg-zinc-900" />;`)).toEqual(["error no-restricted-syntax"]);
  expect(lint(`import { Dialog } from "@base-ui/react/dialog";`)).toEqual(["error no-restricted-imports"]);
});

test("tells hex colours from ticket numbers, anchors and URL fragments", () => {
  for (const colour of ["#fff", "#000", "#1a2b3c", "#11182780", "bg-[#111]", "border-[#e5e7eb]", "1px solid #ccc", "color: #fa0;"])
    expect(lint(`const a = ${JSON.stringify(colour)};`), colour).toEqual(["error no-restricted-syntax"]);
  for (const text of ["Issue #123", "Order #2048", "Ticket #100200", "Fixed in (#4242)", "/docs#feed", "#section"])
    expect(lint(`const a = ${JSON.stringify(text)};`), text).toEqual([]);
  expect(lint(`const a = <a href="#add" id="feed">x</a>;`)).toEqual([]);
  expect(lint(`const a = <a title="#add">x</a>;`)).toEqual(["error no-restricted-syntax"]);
});

test("warns on raw buttons and the dark: variant", () => {
  expect(lint(`const a = <button type="button" />;`)).toEqual(["warn rax/no-raw-button"]);
  expect(lint(`const a = <img className="hidden dark:block" />;`)).toEqual(["warn rax/no-dark-variant"]);
});

test("leaves role utilities, CSS variables and unwrapped primitives alone", () => {
  expect(lint(`const a = <div className="bg-surface text-ink-2 border-line text-danger-ink" style={{ color: "var(--rax-accent)" }} />;`)).toEqual([]);
  expect(lint(`const a = "#main"; const b = "text-darkgray-ish";`)).toEqual([]);
  expect(lint(`import { Toggle } from "@base-ui/react/toggle";`)).toEqual([]);
});
