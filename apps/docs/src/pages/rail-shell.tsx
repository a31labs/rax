import { BASE } from "../base";
import { ComponentPage } from "../ComponentPage";

export function RailShellPage() {
  return (
    <ComponentPage
      inUse={<p className="docs-flat">A full-page layout, so it is shown in its own screen: <a href={`${BASE}screens/bookings`}>Bookings</a>. Open it full screen there; below 1024px the page column becomes a row, below 640px the rail becomes a tab bar.</p>}
      code={`<RailShell
  brand={<Logo />}
  context={<><VenuePicker /> / <AppPicker /></>}
  actions={<Avatar name="Ada Lovelace" />}
  rail={[
    { label: "Home", href: "/", icon: <House /> },
    { label: "Bookings", href: "/bookings", icon: <CalendarCheck />, current: true },
  ]}
  railEnd={[{ label: "Settings", href: "/settings", icon: <Settings /> }]}
  subnav={{ title: "Bookings", items: [{ label: "Today", href: "/bookings", current: true }, { label: "Waitlist", href: "/bookings/waitlist" }] }}
  renderLink={(p) => <NextLink {...p} />}
>
  {children}
</RailShell>`}
    />
  );
}
