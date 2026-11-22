import { BASE } from "../registry";
import { Breadcrumbs } from "@a31labs/rax/breadcrumbs";
import { ComponentPage } from "../ComponentPage";

export function BreadcrumbsPage() {
  return (
    <ComponentPage
      inUse={<Breadcrumbs items={[{ label: "Production", href: `${BASE}components/breadcrumbs` }, { label: "Services", href: `${BASE}components/breadcrumbs` }, { label: "worker" }]} />}
      states={<Breadcrumbs aria-label="Breadcrumb states" items={[{ label: "Hover", href: `${BASE}components/breadcrumbs`, attrs: { "data-state": "hover" } }, { label: "Focus", href: `${BASE}components/breadcrumbs`, attrs: { "data-state": "focus" } }, { label: "Current" }]} />}
      code={`<Breadcrumbs items={[{ label: "Services", href: "/services" }, { label: "worker" }]} />`}
    />
  );
}
