import type { ComponentType } from "react";
import { AlertPage } from "./pages/alert";
import { AppShellPage } from "./pages/app-shell";
import { AvatarPage } from "./pages/avatar";
import { BadgePage } from "./pages/badge";
import { BreadcrumbsPage } from "./pages/breadcrumbs";
import { ButtonPage } from "./pages/button";
import { CheckboxPage } from "./pages/checkbox";
import { ConfirmDialogPage } from "./pages/confirm-dialog";
import { CopyFieldPage } from "./pages/copy-field";
import { DataTablePage } from "./pages/data-table";
import { DialogPage } from "./pages/dialog";
import { EmptyStatePage } from "./pages/empty-state";
import { FieldPage } from "./pages/field";
import { FilterBarPage } from "./pages/filter-bar";
import { IconButtonPage } from "./pages/icon-button";
import { InputPage } from "./pages/input";
import { KbdPage } from "./pages/kbd";
import { KeyValueListPage } from "./pages/key-value-list";
import { MenuPage } from "./pages/menu";
import { PageHeaderPage } from "./pages/page-header";
import { PaginationPage } from "./pages/pagination";
import { PanelPage } from "./pages/panel";
import { PopoverPage } from "./pages/popover";
import { RadioPage } from "./pages/radio";
import { Rules } from "./pages/Rules";
import { SegmentedControlPage } from "./pages/segmented-control";
import { SelectPage } from "./pages/select";
import { SeparatorPage } from "./pages/separator";
import { SkeletonPage } from "./pages/skeleton";
import { SpinnerPage } from "./pages/spinner";
import { StatPage } from "./pages/stat";
import { SwitchPage } from "./pages/switch";
import { TabsPage } from "./pages/tabs";
import { TextareaPage } from "./pages/textarea";
import { ToastPage } from "./pages/toast";
import { Tokens } from "./pages/Tokens";
import { TooltipPage } from "./pages/tooltip";
import { InboxScreen } from "./screens/Inbox";
import { WorkspaceScreen } from "./screens/Workspace";

export const SECTIONS = [
  { id: "components", label: "Components" },
  { id: "screens", label: "Screens" },
  { id: "foundations", label: "Foundations" },
] as const;
export type Section = (typeof SECTIONS)[number]["id"];
/** Sidebar groups, in order. */
export const GROUPS = ["Actions", "Forms", "Display", "Navigation", "Layout", "Overlays", "Data"] as const;
export type Group = (typeof GROUPS)[number];

type Base = { slug: string; title: string; Component: ComponentType };
export type DocPage = Base & ({ section: "components"; group: Group; description: string } | { section: "screens" | "foundations"; description?: string });

// A new component needs one entry here and one file in pages/. The sidebar sorts by GROUPS, then by this order.
const c = (slug: string, title: string, group: Group, description: string, Component: ComponentType): DocPage => ({ section: "components", slug, title, group, description, Component });

export const pages: DocPage[] = [
  c("button", "Button", "Actions", "Starts an action. One primary per view region.", ButtonPage),
  c("icon-button", "Icon button", "Actions", "A button with only an icon, for universally known actions. The label is required.", IconButtonPage),
  c("field", "Field", "Forms", "Label on top, control, hint below. Validates on blur, then live.", FieldPage),
  c("input", "Input", "Forms", "Single-line text entry.", InputPage),
  c("textarea", "Textarea", "Forms", "Multi-line text entry.", TextareaPage),
  c("select", "Select", "Forms", "One value from a short list. Same shape as Input.", SelectPage),
  c("checkbox", "Checkbox", "Forms", "Choices in a form that submits.", CheckboxPage),
  c("radio", "Radio", "Forms", "One choice out of a few, all visible at once.", RadioPage),
  c("switch", "Switch", "Forms", "An on/off setting that applies immediately.", SwitchPage),
  c("copy-field", "Copy field", "Forms", "A read-only value with a copy button that confirms inline.", CopyFieldPage),
  c("badge", "Badge", "Display", "Status and counts. Status always pairs a glyph with a word.", BadgePage),
  c("alert", "Alert", "Display", "An inline message with a status.", AlertPage),
  c("avatar", "Avatar", "Display", "Initials for a person.", AvatarPage),
  c("kbd", "Kbd", "Display", "A key or shortcut.", KbdPage),
  c("skeleton", "Skeleton", "Display", "A placeholder while content loads.", SkeletonPage),
  c("spinner", "Spinner", "Display", "Work in progress. Appears only after 100 ms.", SpinnerPage),
  c("stat", "Stat", "Display", "Key figures in a divided grid.", StatPage),
  c("key-value-list", "Key-value list", "Display", "Labelled values, such as the details of a record.", KeyValueListPage),
  c("empty-state", "Empty state", "Display", "What to do when there is nothing to show yet.", EmptyStatePage),
  c("tabs", "Tabs", "Navigation", "Switches between views of the same content.", TabsPage),
  c("segmented-control", "Segmented control", "Navigation", "Switches a mode or filter. One item is always pressed.", SegmentedControlPage),
  c("breadcrumbs", "Breadcrumbs", "Navigation", "Where the page sits in the hierarchy.", BreadcrumbsPage),
  c("app-shell", "App shell", "Layout", "Top bar with brand, navigation and actions.", AppShellPage),
  c("page-header", "Page header", "Layout", "Title, breadcrumbs and the page's actions.", PageHeaderPage),
  c("panel", "Panel", "Layout", "Groups content on a surface. Never a panel inside a panel.", PanelPage),
  c("separator", "Separator", "Layout", "A 1px divider.", SeparatorPage),
  c("dialog", "Dialog", "Overlays", "For blocking decisions only. Focus is trapped and Escape closes.", DialogPage),
  c("confirm-dialog", "Confirm dialog", "Overlays", "Confirms an irreversible action. Focus starts on Cancel.", ConfirmDialogPage),
  c("popover", "Popover", "Overlays", "Extra detail anchored to a trigger.", PopoverPage),
  c("menu", "Menu", "Overlays", "A short list of actions behind a trigger.", MenuPage),
  c("tooltip", "Tooltip", "Overlays", "A hint on hover and focus. Never the only place for information.", TooltipPage),
  c("toast", "Toast", "Overlays", "Feedback after an action. Stays until dismissed.", ToastPage),
  c("data-table", "Data table", "Data", "Sorting, filtering, selection and paging, on the client or the server.", DataTablePage),
  c("filter-bar", "Filter bar", "Data", "One row of filters above a table.", FilterBarPage),
  c("pagination", "Pagination", "Data", "Moves through pages of results.", PaginationPage),
  { section: "screens", slug: "workspace", title: "Workspace", description: "A service dashboard built only from Rax.", Component: WorkspaceScreen },
  { section: "screens", slug: "inbox", title: "Inbox", description: "A local mail catcher: list, preview and tabs.", Component: InboxScreen },
  { section: "foundations", slug: "tokens", title: "Tokens", description: "Colour roles with their live values and contrast.", Component: Tokens },
  { section: "foundations", slug: "rules", title: "Rules", description: "The design rules, as shipped in DESIGN.md.", Component: Rules },
];

// Slugs from the old flat routes (#/<slug>) whose page was split or moved.
const OLD: Record<string, string> = {
  choices: "components/checkbox", display: "components/badge", navigation: "components/tabs",
  layout: "components/panel", overlays: "components/dialog",
};

export const href = (p: DocPage) => `#/${p.section}/${p.slug}`;

/** Maps a location hash to a page (null is the start page), or to a redirect for old and partial routes. */
export function resolve(hash: string): { page: DocPage | null; redirect?: string } {
  const [sec, slug] = hash.replace(/^#\/?/, "").split(/[?#]/)[0]!.split("/");
  if (!sec) return { page: null };
  const section = SECTIONS.find((s) => s.id === sec);
  if (section) {
    const page = pages.find((p) => p.section === section.id && p.slug === slug);
    if (page) return { page };
    const first = pages.find((p) => p.section === section.id)!;
    return { page: first, redirect: href(first) };
  }
  const moved = OLD[sec] ?? pages.find((p) => p.slug === sec)?.section + "/" + sec;
  const page = pages.find((p) => `${p.section}/${p.slug}` === moved);
  return page ? { page, redirect: href(page) } : { page: null, redirect: "#/" };
}
