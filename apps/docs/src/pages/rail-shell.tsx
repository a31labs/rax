import { BASE } from "../base";
import { ComponentPage } from "../ComponentPage";

export function RailShellPage() {
  return (
    <ComponentPage
      inUse={<p className="docs-flat">A full-page layout, so it is shown in its own screen: <a href={`${BASE}screens/inventory`}>Inventory</a>. Open it full screen there; below 1024px the page column becomes a row, below 640px the rail becomes a tab bar.</p>}
      code={`<RailShell
  brand={<Logo />}
  context={<><CompanyPicker /> / <WarehousePicker /></>}
  actions={<Avatar name="Ada Lovelace" />}
  rail={[
    { label: "Home", href: "/", icon: <House /> },
    { label: "Stock", href: "/stock", icon: <Package />, current: true },
  ]}
  railEnd={[{ label: "Settings", href: "/settings", icon: <Settings /> }]}
  subnav={{ title: "Stock", items: [{ label: "Items", href: "/stock", current: true }, { label: "Transfers", href: "/stock/transfers" }] }}
  renderLink={(p) => <NextLink {...p} />}
>
  {children}
</RailShell>`}
    />
  );
}
