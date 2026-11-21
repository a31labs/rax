import { useEffect, useState } from "react";
import { ControlBar } from "./controls/ControlBar";
import { applySettings, loadSettings, saveSettings, type Settings } from "./controls/settings";
import { pages } from "./registry";

const slugFromHash = () => location.hash.replace(/^#\//, "") || pages[0]!.slug;

export function App() {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [slug, setSlug] = useState(slugFromHash);
  useEffect(() => { applySettings(settings); saveSettings(settings); }, [settings]);
  useEffect(() => {
    const on = () => setSlug(slugFromHash());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  const page = pages.find((p) => p.slug === slug) ?? pages[0]!;
  const groups = [...new Set(pages.map((p) => p.group))];
  return (
    <div className="docs-shell">
      <nav className="docs-nav" aria-label="Pages">
        {groups.map((g) => (
          <section key={g}>
            <h2>{g}</h2>
            <ul>
              {pages.filter((p) => p.group === g).map((p) => (
                <li key={p.slug}><a href={`#/${p.slug}`} aria-current={p.slug === page.slug ? "page" : undefined}>{p.title}</a></li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <main className="docs-main">
        <ControlBar settings={settings} onChange={setSettings} />
        <h1>{page.title}</h1>
        <page.Component />
      </main>
    </div>
  );
}
