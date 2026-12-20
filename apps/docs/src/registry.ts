import { lazyPage, type LazyPage } from "./lazy";
import { BASE } from "./base";
const NumberInputPage = lazyPage(() => import("./pages/number-input"), "NumberInputPage");
const PasswordInputPage = lazyPage(() => import("./pages/password-input"), "PasswordInputPage");
const SliderPage = lazyPage(() => import("./pages/slider"), "SliderPage");
const OtpInputPage = lazyPage(() => import("./pages/otp-input"), "OtpInputPage");
const AuraPage = lazyPage(() => import("./pages/aura"), "AuraPage");
const IndicatorPage = lazyPage(() => import("./pages/indicator"), "IndicatorPage");
const HighlightPage = lazyPage(() => import("./pages/highlight"), "HighlightPage");
const CatalogPage = lazyPage(() => import("./Catalog"), "CatalogPage");
/** The start page's catalog; same chunk as the overview page. */
export const HomeCatalog = lazyPage(() => import("./Catalog"), "HomeCatalog");
const DatePickerPage = lazyPage(() => import("./pages/date-picker"), "DatePickerPage");
const DateRangePickerPage = lazyPage(() => import("./pages/date-range-picker"), "DateRangePickerPage");
const TimeInputPage = lazyPage(() => import("./pages/time-input"), "TimeInputPage");
const DateTimePickerPage = lazyPage(() => import("./pages/date-time-picker"), "DateTimePickerPage");
const SearchInputPage = lazyPage(() => import("./pages/search-input"), "SearchInputPage");
const ComboboxPage = lazyPage(() => import("./pages/combobox"), "ComboboxPage");
const TagInputPage = lazyPage(() => import("./pages/tag-input"), "TagInputPage");
const ColorInputPage = lazyPage(() => import("./pages/color-input"), "ColorInputPage");
const FileDropPage = lazyPage(() => import("./pages/file-drop"), "FileDropPage");
const TileGroupPage = lazyPage(() => import("./pages/tile-group"), "TileGroupPage");
const ChipGroupPage = lazyPage(() => import("./pages/chip-group"), "ChipGroupPage");
const ThemeTogglePage = lazyPage(() => import("./pages/theme-toggle"), "ThemeTogglePage");
const StepsPage = lazyPage(() => import("./pages/steps"), "StepsPage");
const TimelinePage = lazyPage(() => import("./pages/timeline"), "TimelinePage");
const ProgressPage = lazyPage(() => import("./pages/progress"), "ProgressPage");
const SparklinePage = lazyPage(() => import("./pages/sparkline"), "SparklinePage");
const TrackerPage = lazyPage(() => import("./pages/tracker"), "TrackerPage");
const BarListPage = lazyPage(() => import("./pages/bar-list"), "BarListPage");
const CodeBlockPage = lazyPage(() => import("./pages/code-block"), "CodeBlockPage");
const RelativeTimePage = lazyPage(() => import("./pages/relative-time"), "RelativeTimePage");
const AccordionPage = lazyPage(() => import("./pages/accordion"), "AccordionPage");
const CardPage = lazyPage(() => import("./pages/card"), "CardPage");
const DrawerPage = lazyPage(() => import("./pages/drawer"), "DrawerPage");
const SelectionBarPage = lazyPage(() => import("./pages/selection-bar"), "SelectionBarPage");
const SortableListPage = lazyPage(() => import("./pages/sortable-list"), "SortableListPage");
const AlertPage = lazyPage(() => import("./pages/alert"), "AlertPage");
const AppShellPage = lazyPage(() => import("./pages/app-shell"), "AppShellPage");
const SidebarShellPage = lazyPage(() => import("./pages/sidebar-shell"), "SidebarShellPage");
const RailShellPage = lazyPage(() => import("./pages/rail-shell"), "RailShellPage");
const AvatarPage = lazyPage(() => import("./pages/avatar"), "AvatarPage");
const BadgePage = lazyPage(() => import("./pages/badge"), "BadgePage");
const BreadcrumbsPage = lazyPage(() => import("./pages/breadcrumbs"), "BreadcrumbsPage");
const ButtonPage = lazyPage(() => import("./pages/button"), "ButtonPage");
const CheckboxPage = lazyPage(() => import("./pages/checkbox"), "CheckboxPage");
const ConfirmDialogPage = lazyPage(() => import("./pages/confirm-dialog"), "ConfirmDialogPage");
const CopyButtonPage = lazyPage(() => import("./pages/copy-button"), "CopyButtonPage");
const CopyFieldPage = lazyPage(() => import("./pages/copy-field"), "CopyFieldPage");
const DataTablePage = lazyPage(() => import("./pages/data-table"), "DataTablePage");
const DialogPage = lazyPage(() => import("./pages/dialog"), "DialogPage");
const EmptyStatePage = lazyPage(() => import("./pages/empty-state"), "EmptyStatePage");
const FormPage = lazyPage(() => import("./pages/form"), "FormPage");
const FieldPage = lazyPage(() => import("./pages/field"), "FieldPage");
const FilterBarPage = lazyPage(() => import("./pages/filter-bar"), "FilterBarPage");
const IconButtonPage = lazyPage(() => import("./pages/icon-button"), "IconButtonPage");
const InputPage = lazyPage(() => import("./pages/input"), "InputPage");
const KbdPage = lazyPage(() => import("./pages/kbd"), "KbdPage");
const KeyValueListPage = lazyPage(() => import("./pages/key-value-list"), "KeyValueListPage");
const MenuPage = lazyPage(() => import("./pages/menu"), "MenuPage");
const PageHeaderPage = lazyPage(() => import("./pages/page-header"), "PageHeaderPage");
const PaginationPage = lazyPage(() => import("./pages/pagination"), "PaginationPage");
const PanelPage = lazyPage(() => import("./pages/panel"), "PanelPage");
const PopoverPage = lazyPage(() => import("./pages/popover"), "PopoverPage");
const RadioPage = lazyPage(() => import("./pages/radio"), "RadioPage");
const Rules = lazyPage(() => import("./pages/Rules"), "Rules");
const SegmentedControlPage = lazyPage(() => import("./pages/segmented-control"), "SegmentedControlPage");
const SelectPage = lazyPage(() => import("./pages/select"), "SelectPage");
const SeparatorPage = lazyPage(() => import("./pages/separator"), "SeparatorPage");
const SkeletonPage = lazyPage(() => import("./pages/skeleton"), "SkeletonPage");
const SpinnerPage = lazyPage(() => import("./pages/spinner"), "SpinnerPage");
const StatPage = lazyPage(() => import("./pages/stat"), "StatPage");
const SwitchPage = lazyPage(() => import("./pages/switch"), "SwitchPage");
const TabsPage = lazyPage(() => import("./pages/tabs"), "TabsPage");
const TextareaPage = lazyPage(() => import("./pages/textarea"), "TextareaPage");
const ToastPage = lazyPage(() => import("./pages/toast"), "ToastPage");
const LabelsPage = lazyPage(() => import("./pages/Labels"), "LabelsPage");
const McpPage = lazyPage(() => import("./pages/Mcp"), "McpPage");
const Tokens = lazyPage(() => import("./pages/Tokens"), "Tokens");
const TooltipPage = lazyPage(() => import("./pages/tooltip"), "TooltipPage");
const AreaChartPage = lazyPage(() => import("./pages/area-chart"), "AreaChartPage");
const BarChartPage = lazyPage(() => import("./pages/bar-chart"), "BarChartPage");
const LineChartPage = lazyPage(() => import("./pages/line-chart"), "LineChartPage");
const PieChartPage = lazyPage(() => import("./pages/pie-chart"), "PieChartPage");
const RadialChartPage = lazyPage(() => import("./pages/radial-chart"), "RadialChartPage");
const ChartTooltipPage = lazyPage(() => import("./pages/chart-tooltip"), "ChartTooltipPage");
const AnalyticsScreen = lazyPage(() => import("./screens/Analytics"), "AnalyticsScreen");
const WorkspaceScreen = lazyPage(() => import("./screens/Workspace"), "WorkspaceScreen");
const FleetScreen = lazyPage(() => import("./screens/Fleet"), "FleetScreen");
const BookingsScreen = lazyPage(() => import("./screens/Bookings"), "BookingsScreen");
const MonitoringScreen = lazyPage(() => import("./screens/Monitoring"), "MonitoringScreen");

export const SECTIONS = [
  { id: "components", label: "Components" },
  { id: "screens", label: "Screens" },
  { id: "foundations", label: "Foundations" },
] as const;
export type Section = (typeof SECTIONS)[number]["id"];
/** Sidebar groups, in order. */
export const GROUPS = ["Overview", "Actions", "Forms", "Display", "Navigation", "Layout", "Overlays", "Data", "Charts"] as const;
export type Group = (typeof GROUPS)[number];

type Base = { slug: string; title: string; description: string; Component: LazyPage };
export type DocPage = Base & ({ section: "components"; group: Group } | { section: "screens" | "foundations" });

// A new component needs one entry here and one file in pages/. The sidebar sorts by GROUPS, then by this order.
const c = (slug: string, title: string, group: Group, description: string, Component: LazyPage): DocPage => ({ section: "components", slug, title, group, description, Component });

export const pages: DocPage[] = [
  c("all", "All components", "Overview", "Every component with a live preview, by group.", CatalogPage),
  c("button", "Button", "Actions", "Starts an action. One primary per view region.", ButtonPage),
  c("icon-button", "Icon button", "Actions", "A button with only an icon, for universally known actions. The label is required.", IconButtonPage),
  c("copy-button", "Copy button", "Actions", "An inline button that copies a value and confirms with a check.", CopyButtonPage),
  c("field", "Field", "Forms", "Label on top, control, hint below. Validates on blur, then live.", FieldPage),
  c("input", "Input", "Forms", "Single-line text entry.", InputPage),
  c("textarea", "Textarea", "Forms", "Multi-line text entry.", TextareaPage),
  c("select", "Select", "Forms", "One value from a short list. Same shape as Input.", SelectPage),
  c("checkbox", "Checkbox", "Forms", "Choices in a form that submits.", CheckboxPage),
  c("radio", "Radio", "Forms", "One choice out of a few, all visible at once.", RadioPage),
  c("switch", "Switch", "Forms", "An on/off setting that applies immediately.", SwitchPage),
  c("form", "Form", "Forms", "Native form with Standard Schema validation, async submit and errors mapped to fields.", FormPage),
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
  c("sidebar-shell", "Sidebar shell", "Layout", "A wide sidebar with icon navigation, sections and the user at the bottom.", SidebarShellPage),
  c("rail-shell", "Rail shell", "Layout", "A top bar with context pickers, an icon rail and an optional page column.", RailShellPage),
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
  c("search-input", "Search input", "Forms", "Text entry for filtering a list. Escape clears.", SearchInputPage),
  c("date-picker", "Date picker", "Forms", "One calendar day as a plain YYYY-MM-DD string.", DatePickerPage),
  c("date-range-picker", "Date range picker", "Forms", "A period of days, with presets beside two months.", DateRangePickerPage),
  c("time-input", "Time input", "Forms", "A time of day as HH:mm.", TimeInputPage),
  c("date-time-picker", "Date time picker", "Forms", "An instant, picked as wall-clock time in a chosen zone.", DateTimePickerPage),
  c("combobox", "Combobox", "Forms", "Type to find one or several values in a longer list.", ComboboxPage),
  c("tag-input", "Tag input", "Forms", "Free-form values entered as removable tags.", TagInputPage),
  c("color-input", "Color input", "Forms", "A hex colour with a swatch.", ColorInputPage),
  c("file-drop", "File drop", "Forms", "Drop or choose files, with type and size limits.", FileDropPage),
  c("tile-group", "Tile group", "Forms", "One choice from a few options that need a description.", TileGroupPage),
  c("chip-group", "Chip group", "Forms", "Pick several topics or filters, optionally ranked.", ChipGroupPage),
  c("theme-toggle", "Theme toggle", "Actions", "Switches the page between light, dark and system.", ThemeTogglePage),
  c("steps", "Steps", "Navigation", "Progress through a fixed sequence.", StepsPage),
  c("timeline", "Timeline", "Display", "Activity over time, newest first.", TimelinePage),
  c("progress", "Progress", "Display", "How far a task has come, or that it is running.", ProgressPage),
  c("sparkline", "Sparkline", "Display", "A tiny trend line beside a figure.", SparklinePage),
  c("tracker", "Tracker", "Display", "A row of status segments: uptime, heartbeats, runs.", TrackerPage),
  c("bar-list", "Bar list", "Display", "Ranked values with proportional bars.", BarListPage),
  c("code-block", "Code block", "Display", "A snippet with a copy button.", CodeBlockPage),
  c("relative-time", "Relative time", "Display", "A time such as 5 minutes ago, with the exact date on hover.", RelativeTimePage),
  c("accordion", "Accordion", "Layout", "Show and hide sections of content.", AccordionPage),
  c("card", "Card", "Layout", "A linked or static summary of one item, in a grid.", CardPage),
  c("drawer", "Drawer", "Overlays", "A sheet from the left or right edge. Focus is trapped.", DrawerPage),
  c("selection-bar", "Selection bar", "Data", "Bulk actions for the current selection.", SelectionBarPage),
  c("sortable-list", "Sortable list", "Data", "Reorder rows by drag or keyboard.", SortableListPage),
  c("number-input", "Number input", "Forms", "Numeric entry with min, max, step, locale formatting and optional step buttons.", NumberInputPage),
  c("password-input", "Password input", "Forms", "Password field with a show/hide toggle.", PasswordInputPage),
  c("slider", "Slider", "Forms", "Pick a value or a range by dragging or with the arrow keys.", SliderPage),
  c("otp-input", "OTP input", "Forms", "One-time code entry with one cell per character, auto-advance and paste.", OtpInputPage),
  c("indicator", "Indicator", "Display", "A dot or count bubble on a corner of an avatar, icon button or any other element.", IndicatorPage),
  c("highlight", "Highlight", "Display", "Marks every match of a search query inside text.", HighlightPage),
  c("aura", "Aura", "Display", "A calm light travelling along the border of any component, to draw the eye to one recommended item.", AuraPage),
  c("area-chart", "Area chart", "Charts", "One or more measures over time, on one axis.", AreaChartPage),
  c("bar-chart", "Bar chart", "Charts", "Compares values across categories: grouped, stacked or horizontal.", BarChartPage),
  c("line-chart", "Line chart", "Charts", "Several series over time where fills would overlap.", LineChartPage),
  c("pie-chart", "Pie and donut chart", "Charts", "Parts of a whole, up to five slices.", PieChartPage),
  c("radial-chart", "Radial chart", "Charts", "One value against a target.", RadialChartPage),
  c("chart-tooltip", "Chart tooltip", "Charts", "Tooltip and legend content shared by every chart.", ChartTooltipPage),
  { section: "screens", slug: "workspace", title: "Workspace", description: "A service dashboard built only from Rax.", Component: WorkspaceScreen },
  { section: "screens", slug: "fleet", title: "Fleet", description: "A dispatch overview in the sidebar layout.", Component: FleetScreen },
  { section: "screens", slug: "bookings", title: "Bookings", description: "A reservations app in the rail layout, with app and venue pickers.", Component: BookingsScreen },
  { section: "screens", slug: "monitoring", title: "Monitoring", description: "A monitoring dashboard with a top bar over a sidebar.", Component: MonitoringScreen },
  { section: "screens", slug: "analytics", title: "Analytics", description: "Traffic, services and regions over a chosen time range.", Component: AnalyticsScreen },
  { section: "foundations", slug: "tokens", title: "Tokens", description: "Colour roles with their live values and contrast.", Component: Tokens },
  { section: "foundations", slug: "labels", title: "Labels and i18n", description: "Translate every built-in string and set the locale once.", Component: LabelsPage },
  { section: "foundations", slug: "mcp", title: "AI and MCP", description: "Let coding agents look up components through the bundled MCP server.", Component: McpPage },
  { section: "foundations", slug: "rules", title: "Rules", description: "The design rules, as shipped in DESIGN.md.", Component: Rules },
];

/** Pages marked New in the sidebar and the catalog. Empty it at the next release. */
export const NEW = new Set(["number-input", "password-input", "slider", "otp-input", "indicator", "highlight", "aura"]);

// Slugs from the old flat routes (#/<slug>) whose page was split or moved.
const OLD: Record<string, string> = {
  choices: "components/checkbox", display: "components/badge", navigation: "components/tabs",
  layout: "components/panel", overlays: "components/dialog",
  inbox: "screens/analytics", "screens/inbox": "screens/analytics",
  inputs: "components/search-input", disclosure: "components/accordion", "data-display": "components/progress", collections: "components/tile-group",
};

export { BASE };
/** Route of a page relative to BASE; "" is the start page. */
export const routeOf = (p: DocPage | null) => (p ? `${p.section}/${p.slug}` : "");
export const href = (p: DocPage | null) => BASE + routeOf(p);
/** Every prerendered route: the start page, then each page. */
export const routes = [null, ...pages];

export type Route = { page: DocPage | null; notFound?: boolean };

/** Maps an old hash route (#/<section>/<slug> or the flat #/<slug>) to a page. */
function legacy(hash: string): DocPage | null {
  const [sec, slug] = hash.replace(/^#\/?/, "").split(/[?#]/)[0]!.split("/");
  if (!sec) return null;
  const find = (r: string | undefined) => pages.find((p) => routeOf(p) === r);
  if (SECTIONS.some((s) => s.id === sec)) return find(`${sec}/${slug}`) ?? find(OLD[`${sec}/${slug}`]) ?? pages.find((p) => p.section === sec)!;
  return find(OLD[sec] ?? pages.find((p) => p.slug === sec)?.section + "/" + sec) ?? null;
}

/** Maps a location to a page (null is the start page), a 404, or a redirect for old hash routes and section roots. */
export function resolve(pathname: string, hash = ""): Route & { redirect?: string } {
  if (hash.startsWith("#/")) { const page = legacy(hash); return { page, redirect: href(page) }; }
  if (!(pathname + "/").startsWith(BASE)) return { page: null, notFound: true };
  const [sec, slug, ...rest] = pathname.slice(BASE.length).replace(/(^|\/)index\.html$/, "").split("/").filter(Boolean);
  if (!sec) return { page: null };
  const page = pages.find((p) => p.section === sec && p.slug === slug);
  if (page && !rest.length) return { page };
  const first = !slug && pages.find((p) => p.section === sec);
  return first ? { page: first, redirect: href(first) } : { page: null, notFound: true };
}
