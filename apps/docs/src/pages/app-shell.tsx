import { BASE } from "../registry";
import { AppShell } from "@a31labs/rax/app-shell";
import { Avatar } from "@a31labs/rax/avatar";
import { Button } from "@a31labs/rax/button";
import { Kbd } from "@a31labs/rax/kbd";
import { Search } from "lucide-react";
import { ComponentPage } from "../ComponentPage";

const href = `${BASE}components/app-shell`;
const nav = [
  { label: "Services", href, current: true },
  { label: "Deployments", href },
  { label: "Secrets", href },
  { label: "Settings", href },
];
const actions = <><Button variant="ghost"><Search size={16} aria-hidden /> Search <Kbd>⌘K</Kbd></Button><Avatar name="Ada Lovelace" /></>;

export function AppShellPage() {
  return (
    <ComponentPage
      inUse={<div className="docs-window"><AppShell brand="Workspace" nav={nav} actions={actions}><p className="docs-flat">Page content goes here.</p></AppShell></div>}
      states={
        <div className="docs-window docs-window--narrow">
          <AppShell brand="Workspace" nav={nav.map((n, i) => (i === 1 ? { ...n, attrs: { "data-state": "hover" } } : i === 2 ? { ...n, attrs: { "data-state": "focus" } } : n))} actions={<Avatar name="Ada Lovelace" />}>
            <p className="docs-flat">In a narrow container the nav scrolls sideways.</p>
          </AppShell>
        </div>
      }
      code={`<AppShell
  brand="Workspace"
  nav={[{ label: "Services", href: "/services", current: true }, { label: "Secrets", href: "/secrets" }]}
  actions={<Avatar name="Ada Lovelace" />}
  renderLink={(p) => <NextLink {...p} />}
>
  {children}
</AppShell>`}
    />
  );
}
