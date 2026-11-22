import { BASE } from "../base";
import { ComponentPage } from "../ComponentPage";

export function SidebarShellPage() {
  return (
    <ComponentPage
      inUse={<p className="docs-flat">A full-page layout, so it is shown in its own screen: <a href={`${BASE}screens/fleet`}>Fleet</a>. Open it full screen there, and narrow the window below 1024px to see the top bar and the navigation drawer.</p>}
      code={`<SidebarShell
  brand={<><Logo /> Fleetline</>}
  subtitle="Operations"
  switcher={<Menu trigger={<IconButton variant="ghost" size="sm" label="Switch area" icon={<LayoutGrid />} />} items={areas} />}
  nav={[
    { items: [
      { label: "Overview", href: "/", icon: <LayoutDashboard />, current: true },
      { label: "Routes", href: "/routes", icon: <Route />, children: [{ label: "Planned", href: "/routes/planned" }] },
    ] },
    { label: "Reports", items: [{ label: "Notifications", href: "/notifications", icon: <Bell />, badge: "5" }] },
  ]}
  footer={<UserCard />}
  renderLink={(p) => <NextLink {...p} />}
>
  {children}
</SidebarShell>`}
    />
  );
}
