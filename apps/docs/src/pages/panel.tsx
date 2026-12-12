import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage } from "../ComponentPage";

export function PanelPage() {
  return (
    <ComponentPage
      inUse={
        <Panel title="Billing" description="Plan and invoices" actions={<Button size="sm">Edit</Button>}>
          <KeyValueList items={[{ key: "Plan", value: "Team" }, { key: "Next invoice", value: "Dec 1, 2026" }]} />
        </Panel>
      }
      variants={
        <div className="docs-stack docs-stack--fill">
          <Panel title="Danger zone" footer={<><span className="docs-push"><Button variant="danger">Delete project</Button></span><Button variant="ghost">Cancel</Button><Button variant="primary">Save</Button></>}>
            A destructive action sits left in the footer; the rest align right.
          </Panel>
          <Panel collapsible defaultOpen title="Password protection" description="Ask visitors for a password before redirecting" badge={<Badge tone="accent">On</Badge>}
            actions={<Button size="sm" variant="ghost">Remove</Button>}>
            <Field label="Password"><Input type="password" defaultValue="hunter22" /></Field>
          </Panel>
          <Panel collapsible disabled title="Expiry" description="Read-only: the toggle still opens it">
            <Field label="Expires after"><Input defaultValue="30 days" /></Field>
          </Panel>
          <Panel title="Flush" flush>
            <div className="docs-flush-row">Row one, edge to edge</div>
            <div className="docs-flush-row">Row two, edge to edge</div>
          </Panel>
        </div>
      }
      code={`<Panel title="Billing" description="Plan and invoices" actions={<Button size="sm">Edit</Button>} footer={<Button>Save</Button>}>…</Panel>
<Panel collapsible title="Password protection" badge={enabled && <Badge tone="accent">On</Badge>} disabled={!canEdit}>…</Panel>`}
    />
  );
}
