import { AppShell } from "@a31labs/rax/app-shell";
import { IconButton } from "@a31labs/rax/icon-button";
import { Menu } from "@a31labs/rax/menu";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { MenuIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { HeaderControls } from "./controls/HeaderControls";
import { applySettings, loadSettings, saveSettings, type Settings } from "./controls/settings";
import { Home } from "./Home";
import { type DocPage, GROUPS, href, pages, resolve, SECTIONS } from "./registry";

function useRoute() {
  const read = () => {
    const r = resolve(location.hash);
    if (r.redirect) history.replaceState(null, "", r.redirect);
    return r.page;
  };
  const [page, setPage] = useState(read);
  useEffect(() => {
    const on = () => { setPage(read()); scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return page;
}

export function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const page = useRoute();
  useEffect(() => { applySettings(settings); saveSettings(settings); }, [settings]);
  useEffect(() => { document.title = page ? `${page.title} · Rax` : "Rax"; }, [page]);
  return (
    <AppShell
      className="docs-app"
      brand={<a className="docs-brand" href="#/"><span className="docs-brand__mark" aria-hidden />Rax</a>}
      nav={SECTIONS.map((s) => ({ label: s.label, href: `#/${s.id}`, current: page?.section === s.id }))}
      actions={
        <>
          <span className="docs-sectionmenu">
            <Menu
              trigger={<IconButton variant="ghost" label="Sections" icon={<MenuIcon size={18} aria-hidden />} />}
              items={SECTIONS.map((s) => ({ label: s.label, onSelect: () => { location.hash = `/${s.id}`; } }))}
            />
          </span>
          <HeaderControls settings={settings} onChange={setSettings} />
        </>
      }
    >
      {page ? <PageView page={page} /> : <Home />}
    </AppShell>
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
            {items.map((p) => <li key={p.slug}><a href={href(p)} aria-current={p === page ? "page" : undefined}>{p.title}</a></li>)}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** One documentation page with its title, and the sidebar or screen tabs of its section. */
export function PageView({ page }: { page: DocPage }) {
  const screens = pages.filter((p) => p.section === "screens");
  const head = (
    <header className="docs-head">
      <h1>{page.title}</h1>
      {page.description && <p>{page.description}</p>}
      {page.section === "screens" && (
        <SegmentedControl label="Screen" value={page.slug} onValueChange={(v) => { location.hash = `/screens/${v}`; }} items={screens.map((p) => ({ value: p.slug, label: p.title }))} />
      )}
    </header>
  );
  if (page.section === "screens") {
    return (
      <div className="docs-wide">
        {head}
        <page.Component key={page.slug} />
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
