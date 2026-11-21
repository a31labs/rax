import { Button } from "@a31labs/rax/button";
import { PageHeader } from "@a31labs/rax/page-header";
import { ComponentPage } from "../ComponentPage";

export function PageHeaderPage() {
  return (
    <ComponentPage
      inUse={<PageHeader title="worker" breadcrumbs={[{ label: "Production", href: "#/components/page-header" }, { label: "Services", href: "#/components/page-header" }, { label: "worker" }]} actions={<><Button variant="ghost">Logs</Button><Button variant="primary">Deploy</Button></>} />}
      code={`<PageHeader title="worker" breadcrumbs={[{ label: "Services", href: "/services" }, { label: "worker" }]} actions={<Button variant="primary">Deploy</Button>} />`}
    />
  );
}
