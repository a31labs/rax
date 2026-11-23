import { useState } from "react";
import { CodeBlock } from "@a31labs/rax/code-block";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";

const clients = [
  { value: "claude", label: "Claude Code" },
  { value: "cursor", label: "Cursor" },
  { value: "vscode", label: "VS Code" },
];
// always with -p: the unscoped name "rax-mcp" on npm does not belong to Rax
const args = ["-y", "-p", "@a31labs/rax", "rax-mcp"];
const tools: [string, string][] = [
  ["list_components", "every component with its import line and a one-line summary"],
  ["get_component", "one component's full rules, import line and the link to its usage snippet"],
  ["search_components", "components whose name or rules mention the words you give"],
  ["get_design_rules", "the whole DESIGN.md, or one section such as Setup or Colour roles"],
];

const json = (v: unknown) => JSON.stringify(v, null, 2);

export function McpPage() {
  const [client, setClient] = useState("claude");
  const server = { command: "npx", args };
  return (
    <article className="docs-rules">
      <p>
        <code>@a31labs/rax</code> ships an MCP server, <code>rax-mcp</code>, so coding agents look components up instead of guessing. It answers from the{" "}
        <code>DESIGN.md</code> of the installed version, runs locally over stdio and needs no network.
      </p>
      <h2>Tools</h2>
      <ul>{tools.map(([name, what]) => <li key={name}><code>{name}</code>: {what}.</li>)}</ul>
      <h2>Setup</h2>
      <p>With the package in your project, <code>npx</code> runs the project's own copy, so the rules match the version you use. Elsewhere it fetches the latest release.</p>
      <Tabs value={client} onValueChange={setClient} items={clients}>
        <TabPanel value="claude">
          <CodeBlock title="Terminal" language="sh" code={`claude mcp add rax -- npx ${args.join(" ")}`} />
          <p>Or share it with the team in <code>.mcp.json</code> at the project root:</p>
          <CodeBlock title=".mcp.json" language="json" code={json({ mcpServers: { rax: server } })} />
        </TabPanel>
        <TabPanel value="cursor">
          <CodeBlock title=".cursor/mcp.json" language="json" code={json({ mcpServers: { rax: server } })} />
        </TabPanel>
        <TabPanel value="vscode">
          <CodeBlock title=".vscode/mcp.json" language="json" code={json({ servers: { rax: { type: "stdio", ...server } } })} />
        </TabPanel>
      </Tabs>
      <h2>Without MCP</h2>
      <p>
        Every docs page has a markdown twin, listed in <a href="https://rax.a31.at/llms.txt">llms.txt</a>; <a href="https://rax.a31.at/llms-full.txt">llms-full.txt</a> has
        all of it in one file. The same rules ship in the package as <code>node_modules/@a31labs/rax/DESIGN.md</code>.
      </p>
    </article>
  );
}
