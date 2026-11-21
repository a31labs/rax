import { Button } from "@a31labs/rax/button";
import { EmptyState } from "@a31labs/rax/empty-state";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Frames } from "../Frames";

const col = { display: "grid", gap: 16 } as const;
const left = { marginRight: "auto" } as const;

export function LayoutPage() {
  return (
    <>
      <p>Panels group content on a surface. Never nest a panel inside a panel.</p>
      <h2>Panel</h2>
      <Frames>
        <div style={col}>
          <Panel title="Title only">Body content.</Panel>
          <Panel title="Billing" description="Manage your plan and invoices." actions={<Button>Edit</Button>}>Body content.</Panel>
          <Panel title="Danger zone" footer={<><span style={left}><Button variant="danger">Delete project</Button></span><Button variant="ghost">Cancel</Button><Button>Save</Button></>}>Body content.</Panel>
          <Panel title="Flush" flush><div style={{ padding: "12px 20px" }}>Row one, edge to edge</div><div style={{ padding: "12px 20px", borderTop: "1px solid var(--rax-line)" }}>Row two, edge to edge</div></Panel>
        </div>
      </Frames>
      <h2>StatGrid</h2>
      <Frames>
        <StatGrid>
          <Stat label="Uptime" value="99.98%" />
          <Stat label="Requests" value="1,284,031" />
          <Stat label="p95 latency" value="182 ms" />
          <Stat label="Errors" value="37" />
        </StatGrid>
      </Frames>
      <h3>Narrow container (wrapped, long value)</h3>
      <Frames>
        <div style={{ maxWidth: 300 }}>
          <StatGrid>
            <Stat label="Uptime" value="99.98%" />
            <Stat label="Requests" value="1,284,031" />
            <Stat label="p95 latency" value="182 ms" />
            <Stat label="Checksum" value="0x9f8a7b6c5d4e3f2a1b0c" />
          </StatGrid>
        </div>
      </Frames>
      <h2>KeyValueList</h2>
      <Frames>
        <KeyValueList items={[{ key: "Region", value: "eu-west-1" }, { key: "Owner", value: "Platform team" }, { key: "Deploy ID", value: "dep_8f2a91c4", mono: true }]} />
      </Frames>
      <h2>EmptyState</h2>
      <Frames>
        <div style={col}>
          <EmptyState title="No services yet" description="Create a service to start deploying." action={<Button>Create service</Button>} />
          <EmptyState title="No results" description="Try a different filter." />
        </div>
      </Frames>
      <h2>PageHeader</h2>
      <Frames>
        <PageHeader title="api" breadcrumbs={[{ label: "Production", href: "#/layout" }, { label: "Services", href: "#/layout" }, { label: "api" }]} actions={<><Button variant="ghost">Logs</Button><Button>Deploy</Button></>} />
      </Frames>
      <pre><code>{`<PageHeader title="api" breadcrumbs={[{ label: "Services", href: "/services" }, { label: "api" }]} actions={<Button>Deploy</Button>} />
<Panel title="Billing" description="Plan and invoices" footer={<Button>Save</Button>}>…</Panel>
<StatGrid><Stat label="Uptime" value="99.98%" /></StatGrid>
<KeyValueList items={[{ key: "ID", value: "dep_8f2a", mono: true }]} />
<EmptyState title="No services yet" action={<Button>Create</Button>} />`}</code></pre>
    </>
  );
}
