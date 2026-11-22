import { BASE } from "../registry";
import { Button } from "@a31labs/rax/button";
import { PageHeader } from "@a31labs/rax/page-header";
import { ComponentPage } from "../ComponentPage";

export function PageHeaderPage() {
  return (
    <ComponentPage
      inUse={<PageHeader level={2} title="worker" breadcrumbs={[{ label: "Production", href: `${BASE}components/page-header` }, { label: "Services", href: `${BASE}components/page-header` }, { label: "worker" }]} actions={<><Button variant="ghost">Logs</Button><Button variant="primary">Deploy</Button></>} />}
      code={`<PageHeader title="worker" breadcrumbs={[{ label: "Services", href: "/services" }, { label: "worker" }]} actions={<Button variant="primary">Deploy</Button>} />`}
    />
  );
}
