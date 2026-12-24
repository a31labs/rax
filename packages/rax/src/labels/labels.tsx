import { createContext, use, useMemo, type ReactNode } from "react";

/**
 * Every default UI string, one camelCase namespace per component. Function labels take pre-formatted strings
 * (format numbers with `Intl.NumberFormat(useLocale())` first), so plurals and word order stay in the translation.
 */
const discard = { title: "Discard changes?", description: "Your unsaved changes will be lost.", discard: "Discard" };

export const defaultLabels = {
  appShell: { main: "Main" },
  barList: { showLess: "Show less", showAll: (count: string) => `Show all ${count}` },
  breadcrumbs: { label: "Breadcrumb" },
  codeBlock: { copy: "Copy", copied: "Copied" },
  colorInput: { pick: "Pick colour" },
  combobox: { loading: "Loading…", empty: "No results", showOptions: "Show options", create: (text: string) => `Create “${text}”`, remove: (label: string) => `Remove ${label}` },
  dialog: discard,
  confirmDialog: { cancel: "Cancel", error: "Something went wrong" },
  copyButton: { copy: "Copy", copied: "Copied", failed: "Copy failed" },
  copyField: { copy: "Copy", copied: "Copied", blocked: "Press Ctrl+C or ⌘C to copy" },
  dataTable: {
    retry: "Retry", rowsPerPage: "Rows per page", expand: "Expand row", collapse: "Collapse row",
    range: (from: string, to: string, total: string) => `${from}–${to} of ${total}`, columns: "Columns", resetColumns: "Reset columns", selectAll: "Select all", loadMore: "Load more",
    noMatches: "No matches", noMatchesHint: "Try a different filter.", empty: "Nothing here yet",
  },
  datePicker: { clear: "Clear date", popup: "Choose date", presets: "Presets", time: "Time", nav: "Month navigation" },
  dateRangePicker: { clear: "Clear range", popup: "Choose date range", presets: "Presets", time: "Time", nav: "Month navigation" },
  dateTimePicker: { clear: "Clear date and time", popup: "Choose date and time", presets: "Presets", time: "Time", nav: "Month navigation" },
  drawer: { close: "Close", ...discard },
  fileDrop: {
    remove: (name: string) => `Remove ${name}`, tooMany: "Too many files.",
    chooseMultiple: "Choose files or drop them here", chooseOne: "Choose a file or drop it here",
    notAccepted: (name: string) => `${name} is not an accepted file type.`,
    tooLarge: (name: string, size: string) => `${name} is larger than ${size}.`,
  },
  field: { optional: "Optional" },
  filterBar: { search: "Search", filters: "Filters", active: (count: string) => `Filters, ${count} active` },
  pagination: {
    label: "Pagination", previous: "Previous", next: "Next",
    pageOf: (page: string, total: string) => `Page ${page} of ${total}`,
    page: (page: string) => `Page ${page}`,
    showing: (from: string, to: string, total: string) => `Showing ${from}–${to} of ${total}`,
  },
  passwordInput: { show: "Show password", hide: "Hide password" },
  railShell: { main: "Main", expand: "Expand navigation", collapse: "Collapse navigation" },
  searchInput: { clear: "Clear search" },
  selectionBar: { clear: "Clear selection", selected: (count: string) => `${count} selected` },
  sidebarShell: { main: "Main", expand: "Expand sidebar", collapse: "Collapse sidebar", open: "Open navigation" },
  spinner: { loading: "Loading" },
  toast: { dismiss: "Dismiss" },
};

export type RaxLabels = typeof defaultLabels;
/** Type of a component's `labels` prop: the strings of one namespace, all optional. */
export type LabelsOf<K extends keyof RaxLabels> = Partial<RaxLabels[K]>;
export type RaxLabelsOverride = { [K in keyof RaxLabels]?: LabelsOf<K> };

type State = { labels: RaxLabelsOverride; locale?: string };
const LabelsContext = createContext<State>({ labels: {} });

function canonical(locale: string | undefined) {
  try { return locale ? Intl.getCanonicalLocales(locale)[0] : undefined; } catch { return "en-US"; }
}

/** Localise every component below once. Nested providers merge namespace-wise over their parent. */
export function LabelsProvider({ labels, locale, children }: { labels?: RaxLabelsOverride; locale?: string; children: ReactNode }) {
  const parent = use(LabelsContext);
  const value = useMemo<State>(() => {
    const merged: Record<string, object> = { ...parent.labels };
    for (const [ns, strings] of Object.entries(labels ?? {})) merged[ns] = { ...merged[ns], ...Object.fromEntries(Object.entries(strings ?? {}).filter(([, v]) => v !== undefined)) };
    return { labels: merged as RaxLabelsOverride, locale: canonical(locale) ?? parent.locale };
  }, [parent, labels, locale]);
  return <LabelsContext value={value}>{children}</LabelsContext>;
}

/** Strings of one namespace: defaults < provider < `labels` prop. Undefined values never override. */
export function useLabels<K extends keyof RaxLabels>(namespace: K, labels?: LabelsOf<K>): RaxLabels[K] {
  const result: Record<string, unknown> = { ...defaultLabels[namespace] };
  for (const source of [use(LabelsContext).labels[namespace], labels]) {
    for (const [k, v] of Object.entries(source ?? {})) if (v !== undefined) result[k] = v;
  }
  return result as RaxLabels[K];
}

/** The provider's locale, else a fixed `en-US`: never the runtime locale, so server and client markup agree. */
export function useLocale(): string {
  return use(LabelsContext).locale ?? "en-US";
}

/** The provider's locale or `undefined`: for choices that should follow the browser unless a locale was set (week start). */
export function useExplicitLocale(): string | undefined {
  return use(LabelsContext).locale;
}
