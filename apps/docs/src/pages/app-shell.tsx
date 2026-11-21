import { AppShell } from "@a31labs/rax/app-shell";
import { Avatar } from "@a31labs/rax/avatar";
import { Button } from "@a31labs/rax/button";
import { Kbd } from "@a31labs/rax/kbd";
import { Search } from "lucide-react";
import { Frames } from "../Frames";

const nav = [
  { label: "Services", href: "#/app-shell?Services", current: true },
  { label: "Deployments", href: "#/app-shell?Deployments", attrs: { "data-state": "hover" } },
  { label: "Secrets", href: "#/app-shell?Secrets", attrs: { "data-state": "focus" } },
  { label: "Settings", href: "#/app-shell?Settings" },
];
const actions = <><Button variant="ghost"><Search size={16} aria-hidden /> Search <Kbd>⌘K</Kbd></Button><Avatar name="Ada Lovelace" /></>;
const shell = <AppShell brand="Workspace" nav={nav} actions={actions}>Page content goes here.</AppShell>;

const snippet = `<AppShell
  brand="Workspace"
  nav={[{ label: "Services", href: "/services", current: true }, { label: "Secrets", href: "/secrets" }]}
  actions={<Avatar name="Ada Lovelace" />}
  renderLink={(p) => <NextLink {...p} />}
>
  {children}
</AppShell>`;

export function AppShellPage() {
  return (
    <>
      <p>Top bar with brand, navigation and actions. Current item: services; hover and focus are forced on the next two.</p>
      <h2>AppShell</h2>
      <div style={{ display: "grid", gap: 16 }}>
        {(["light", "dark"] as const).map((m) => <div key={m} className="docs-frame" data-mode={m}>{shell}</div>)}
      </div>
      <h3>Narrow container (nav scrolls horizontally)</h3>
      <Frames><div style={{ maxWidth: 480 }}>{shell}</div></Frames>
      <h2>Usage</h2>
      <pre><code>{snippet}</code></pre>
    </>
  );
}
