// @vitest-environment node
import { execFileSync } from "node:child_process";
import { expect, test } from "vitest";

const bin = new URL("../bin/rax-mcp.mjs", import.meta.url).pathname;

test("rax-mcp answers an MCP session over stdio", () => {
  const msgs = [
    { id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "0" } } },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    { id: 3, method: "tools/call", params: { name: "get_component", arguments: { name: "DataTable" } } },
    { id: 4, method: "tools/call", params: { name: "get_component", arguments: { name: "Tabel" } } },
    { id: 5, method: "nope" },
  ];
  const input = msgs.map((m) => JSON.stringify({ jsonrpc: "2.0", ...m })).join("\n") + "\n";
  const res = execFileSync("node", [bin], { input, encoding: "utf8" }).trim().split("\n").map((l) => JSON.parse(l));

  expect(res.map((r) => r.id)).toEqual([1, 2, 3, 4, 5]); // the notification gets no reply
  expect(res[0].result).toMatchObject({ protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "rax" } });
  expect(res[1].result.tools.map((t: { name: string }) => t.name)).toEqual(["list_components", "get_component", "search_components", "get_design_rules"]);
  const text = res[2].result.content[0].text;
  expect(text).toContain('import { DataTable } from "@a31labs/rax/data-table";');
  expect(text).toContain("https://rax.a31.at/components/data-table.md");
  expect(text).toContain("#### DataTable");
  expect(res[3].result).toMatchObject({ isError: true });
  expect(res[3].result.content[0].text).toContain("Tabs");
  expect(res[4].error.code).toBe(-32601);
});

test("rax-mcp survives malformed input and never resolves Object.prototype names", () => {
  const input = ["null", JSON.stringify({ jsonrpc: "2.0", id: 1, method: "toString" }),
    JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "constructor" } }),
    JSON.stringify({ jsonrpc: "2.0", id: 3, result: {} }), // a client response gets no reply
    JSON.stringify([{ jsonrpc: "2.0", id: 4, method: "ping" }]),
    JSON.stringify({ jsonrpc: "2.0", id: 5, method: "initialize", params: { protocolVersion: "1999-01-01" } })].join("\n") + "\n";
  const res = execFileSync("node", [bin], { input, encoding: "utf8" }).trim().split("\n").map((l) => JSON.parse(l));
  expect(res).toHaveLength(5);
  expect(res[4].result.protocolVersion).toBe("2025-11-25"); // an unknown client version gets the latest one the server speaks
  expect(res[0].error.code).toBe(-32600);
  expect(res[1].error.code).toBe(-32601);
  expect(res[2].error.code).toBe(-32602);
  expect(res[3]).toEqual([{ jsonrpc: "2.0", id: 4, result: {} }]);
});
