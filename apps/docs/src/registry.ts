import type { ComponentType } from "react";
import { ButtonPage } from "./pages/button";
import { FieldPage } from "./pages/field";
import { SelectPage } from "./pages/select";
import { ChoicesPage } from "./pages/choices";
import { DisplayPage } from "./pages/display";
import { NavigationPage } from "./pages/navigation";
import { LayoutPage } from "./pages/layout";
import { OverlaysPage } from "./pages/overlays";
import { ToastPage } from "./pages/toast";
import { AppShellPage } from "./pages/app-shell";
import { DataTablePage } from "./pages/data-table";
import { InputsPage } from "./pages/inputs";
import { DisclosurePage } from "./pages/disclosure";
import { DataDisplayPage } from "./pages/data-display";
import { CollectionsPage } from "./pages/collections";
import { WorkspaceScreen } from "./screens/Workspace";
import { InboxScreen } from "./screens/Inbox";
import { Tokens } from "./pages/Tokens";
import { Rules } from "./pages/Rules";

export type DocPage = { slug: string; title: string; group: "Foundations" | "Primitives" | "Patterns" | "Screens"; Component: ComponentType };

export const pages: DocPage[] = [{ slug: "tokens", title: "Tokens", group: "Foundations", Component: Tokens },
  { slug: "rules", title: "Rules", group: "Foundations", Component: Rules },
  { slug: "button", title: "Button", group: "Primitives", Component: ButtonPage },
  { slug: "field", title: "Field & Input", group: "Primitives", Component: FieldPage },
  { slug: "select", title: "Select", group: "Primitives", Component: SelectPage },
  { slug: "choices", title: "Checkbox, Radio, Switch", group: "Primitives", Component: ChoicesPage },
  { slug: "display", title: "Badge, Alert, Kbd, Avatar, Skeleton, Separator", group: "Primitives", Component: DisplayPage },
  { slug: "navigation", title: "Tabs, Segmented control, Breadcrumbs", group: "Primitives", Component: NavigationPage },
  { slug: "layout", title: "Panel, Stats, Key-value, Empty state, Page header", group: "Patterns", Component: LayoutPage },
  { slug: "overlays", title: "Dialog, Popover, Menu, Tooltip, CopyField", group: "Primitives", Component: OverlaysPage },
  { slug: "inputs", title: "Search, Combobox, Tags, Colour, File drop", group: "Primitives", Component: InputsPage },
  { slug: "disclosure", title: "Accordion, Drawer, Theme toggle, Steps, Timeline", group: "Primitives", Component: DisclosurePage },
  { slug: "data-display", title: "Progress, Sparkline, Bar list, Code block, Relative time", group: "Primitives", Component: DataDisplayPage },
  { slug: "toast", title: "Toast", group: "Primitives", Component: ToastPage },
  { slug: "app-shell", title: "AppShell, TopNav", group: "Patterns", Component: AppShellPage },
  { slug: "data-table", title: "DataTable, Pagination", group: "Patterns", Component: DataTablePage },
  { slug: "collections", title: "Card, Tile group, Chips, Selection bar, Sortable list", group: "Patterns", Component: CollectionsPage },
  { slug: "workspace", title: "Workspace", group: "Screens", Component: WorkspaceScreen },
  { slug: "inbox", title: "Inbox", group: "Screens", Component: InboxScreen },
];
