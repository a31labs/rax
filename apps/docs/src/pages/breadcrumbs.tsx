import { Breadcrumbs } from "@a31labs/rax/breadcrumbs";
import { ComponentPage } from "../ComponentPage";

export function BreadcrumbsPage() {
  return (
    <ComponentPage
      inUse={<Breadcrumbs items={[{ label: "Production", href: "#/components/breadcrumbs" }, { label: "Services", href: "#/components/breadcrumbs" }, { label: "worker" }]} />}
      states={<Breadcrumbs aria-label="Breadcrumb states" items={[{ label: "Hover", href: "#/components/breadcrumbs", attrs: { "data-state": "hover" } }, { label: "Focus", href: "#/components/breadcrumbs", attrs: { "data-state": "focus" } }, { label: "Current" }]} />}
      code={`<Breadcrumbs items={[{ label: "Services", href: "/services" }, { label: "worker" }]} />`}
    />
  );
}
