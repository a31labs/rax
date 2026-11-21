import { Button } from "@a31labs/rax/button";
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
          <Panel title="Flush" flush>
            <div className="docs-flush-row">Row one, edge to edge</div>
            <div className="docs-flush-row">Row two, edge to edge</div>
          </Panel>
        </div>
      }
      code={`<Panel title="Billing" description="Plan and invoices" actions={<Button size="sm">Edit</Button>} footer={<Button>Save</Button>}>…</Panel>`}
    />
  );
}
