import { AppShell } from "@a31labs/rax/app-shell";
import { ScreenFrame } from "./ScreenFrame";
import { VERSION } from "./version";

const NPM = "https://www.npmjs.com/package/@a31labs/rax";
const REPO = "https://github.com/a31labs/rax";
import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { IconButton } from "@a31labs/rax/icon-button";
import { Menu } from "@a31labs/rax/menu";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { MenuIcon } from "lucide-react";
import { Component, type ReactNode, startTransition, Suspense, useEffect, useRef, useState } from "react";
import { HeaderControls } from "./controls/HeaderControls";
import { applySettings, loadSettings, saveSettings, type Settings } from "./controls/settings";
import { Home } from "./Home";
import { applyHead, markdownPath } from "./head";
import { BASE, type DocPage, GROUPS, href, NEW, pages, resolve, type Route, routeOf, SECTIONS } from "./registry";

function current(): Route {
  const r = resolve(location.pathname, location.hash);
  if (r.redirect) history.replaceState(null, "", r.redirect + location.search);
  return r;
}

/** Client-side navigation to a path under BASE. */
export function navigate(to: string) {
  history.pushState(null, "", to);
  scrollTo(0, 0);
  dispatchEvent(new PopStateEvent("popstate"));
}

/** The link under an event when it is a same-origin page link the app handles itself. */
function appLink(e: Event): HTMLAnchorElement | null {
  const a = (e.target as Element | null)?.closest?.("a");
  if (!a || a.target || a.hasAttribute("download")) return null;
  if (a.origin !== location.origin || !a.getAttribute("href")?.startsWith(BASE) || /\.(md|txt|xml|png|svg)$/.test(a.pathname)) return null;
  return a;
}

// plain left clicks on app links stay in the app; hash links and modified clicks keep browser behaviour
function onClick(e: MouseEvent) {
  const a = appLink(e);
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a) return;
  e.preventDefault();
  navigate(a.pathname + a.search + a.hash);
}

// pointing at or focusing a link starts loading its page, so the click usually finds the chunk ready
function onIntent(e: Event) {
  const a = appLink(e);
  if (a) resolve(a.pathname).page?.Component.preload().catch(() => {}); // a failed load is retried and reported on navigation
}

function useRoute(initial?: Route) {
  const [route, setRoute] = useState<Route>(() => initial ?? current());
  useEffect(() => {
    // a transition keeps the current page on screen while the next page's chunk loads
    const on = () => startTransition(() => setRoute(current()));
    const onHash = () => { if (location.hash.startsWith("#/")) on(); };
    addEventListener("popstate", on);
    addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    const intents = ["pointerover", "focusin", "touchstart"] as const;
    for (const t of intents) document.addEventListener(t, onIntent, { passive: true });
    return () => {
      removeEventListener("popstate", on); removeEventListener("hashchange", onHash); document.removeEventListener("click", onClick);
      for (const t of intents) document.removeEventListener(t, onIntent);
    };
  }, []);
  return route;
}

/** The docs app. `route` is given when prerendering; in the browser the route comes from the location. */
export function App({ route: initial }: { route?: Route }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const route = useRoute(initial);
  const { page } = route;
  useEffect(() => { applySettings(settings); saveSettings(settings); }, [settings]);
  useEffect(() => applyHead(route), [route]);
  const first = (id: string) => pages.find((p) => p.section === id)!;
  return (
    <>
      <a className="docs-skip" href="#content">Skip to content</a>
      <AppShell
        className="docs-app"
        brand={<><a className="docs-brand" href={href(null)}><span className="docs-brand__mark" aria-hidden />Rax</a><a className="docs-version" href={NPM} aria-label={`v${VERSION} on npm`}>v{VERSION}</a></>}
        nav={SECTIONS.map((s) => ({ label: s.label, href: href(first(s.id)), current: page?.section === s.id }))}
        actions={
          <>
            <span className="docs-sectionmenu">
              <Menu
                trigger={<IconButton variant="ghost" label="Sections" icon={<MenuIcon size={18} aria-hidden />} />}
                items={SECTIONS.map((s) => ({ label: s.label, onSelect: () => navigate(href(first(s.id))) }))}
              />
            </span>
            <HeaderControls settings={settings} onChange={setSettings} />
          </>
        }
      >
        <div id="content" tabIndex={-1} className="docs-main">
          <PageBoundary key={routeOf(page)}>
            <Suspense fallback={null}>
              {route.notFound ? <NotFound /> : page ? <PageView page={page} /> : <Home />}
            </Suspense>
          </PageBoundary>
        </div>
        <footer className="docs-foot">
          <span>Rax {VERSION} is MIT licensed. Made by <a href="https://a31.at/">a31 Labs</a>.</span>
          <a href={REPO}>GitHub</a>
          <a href="https://a31.at/imprint/">Imprint</a>
          <a href="https://a31.at/privacy/">Privacy</a>
        </footer>
      </AppShell>
    </>
  );
}

/** Keeps the header and navigation usable when a page throws or its chunk fails to load (for example after a redeploy). */
export class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="docs-wide" role="alert">
        <header className="docs-head">
          <h1>This page could not be shown</h1>
          <p>Something went wrong while loading it. Reloading usually helps, especially after the docs were updated.</p>
        </header>
        <Button variant="primary" onClick={() => location.reload()}>Reload</Button>
      </div>
    );
  }
}

export function NotFound() {
  return (
    <div className="docs-wide">
      <header className="docs-head">
        <h1>Page not found</h1>
        <p>This page does not exist, or it has moved.</p>
      </header>
      <a className="rax-btn rax-btn--primary" href={href(pages[0]!)}>Browse components</a>
    </div>
  );
}

function Sidebar({ page }: { page: DocPage }) {
  const list = pages.filter((p) => p.section === page.section);
  const groups = page.section === "components" ? GROUPS.map((g) => ({ g, items: list.filter((p) => p.section === "components" && p.group === g) })) : [{ g: undefined, items: list }];
  return (
    <nav className="docs-side" aria-label={SECTIONS.find((s) => s.id === page.section)!.label}>
      {groups.filter((x) => x.items.length).map(({ g, items }) => (
        <div key={g ?? "all"} className="docs-side__group">
          {g && <h2>{g}</h2>}
          <ul>
            {items.map((p) => <li key={p.slug}><a href={href(p)} aria-current={p === page ? "page" : undefined}>{p.title}{NEW.has(p.slug) && <Badge tone="accent">New</Badge>}</a></li>)}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Copies the page's markdown twin (title, import, usage, rules) for pasting into an AI chat; the twins exist in the built site. */
function CopyMarkdown({ page }: { page: DocPage }) {
  const [label, setLabel] = useState("Copy for AI");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const url = markdownPath(href(page));
  const copy = async () => {
    const markdown = fetch(url).then(async (res) => {
      const text = await res.text();
      if (!res.ok || text.trimStart().startsWith("<")) throw new Error("no markdown"); // the dev server answers with the app's HTML
      return text;
    });
    try {
      // Safari only allows clipboard writes inside the click, so the pending fetch goes in as a ClipboardItem promise
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
        await navigator.clipboard.write([new ClipboardItem({ "text/plain": markdown.then((t) => new Blob([t], { type: "text/plain" })) })]);
      } else {
        await navigator.clipboard.writeText(await markdown);
      }
      setLabel("Copied");
    } catch {
      setLabel("Not available here");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel("Copy for AI"), 2000);
  };
  return (
    <div className="docs-head__actions">
      <Button size="sm" onClick={copy}><span aria-live="polite">{label}</span></Button>
      <a className="rax-btn rax-btn--ghost rax-btn--sm" href={url}>Markdown</a>
    </div>
  );
}

/** One documentation page with its title, and the sidebar or screen tabs of its section. */
export function PageView({ page }: { page: DocPage }) {
  const screens = pages.filter((p) => p.section === "screens");
  const head = (
    <header className="docs-head">
      <h1>{page.title}</h1>
      {page.description && <p>{page.description}</p>}
      <CopyMarkdown page={page} />
    </header>
  );
  if (page.section === "screens") {
    return (
      <div className="docs-wide">
        {head}
        <ScreenFrame bar={<SegmentedControl label="Screen" value={page.slug} onValueChange={(v) => navigate(href(screens.find((p) => p.slug === v)!))} items={screens.map((p) => ({ value: p.slug, label: p.title }))} />}>
          <page.Component key={page.slug} />
        </ScreenFrame>
      </div>
    );
  }
  return (
    <div className="docs-layout">
      <Sidebar page={page} />
      <article className="docs-content">
        {head}
        <page.Component key={page.slug} />
      </article>
    </div>
  );
}
