import { Badge } from "@a31labs/rax/badge";
import { Card, CardGrid } from "@a31labs/rax/card";
import { SearchInput } from "@a31labs/rax/search-input";
import { useState } from "react";
import { previewOf } from "./previews";
import { type DocPage, GROUPS, href, NEW, pages, SECTIONS } from "./registry";

const match = (p: DocPage, q: string) => !q || [p.title, p.description, p.slug, "group" in p ? p.group : ""].some((s) => s.toLowerCase().includes(q));
const anchor = (s: string) => "c-" + s.toLowerCase();
/** Component pages without the overview itself. */
export const componentPages = () => pages.filter((p): p is DocPage & { section: "components" } => p.section === "components" && p.group !== "Overview");

function Tiles({ items }: { items: DocPage[] }) {
  return (
    <CardGrid className="docs-cat__grid">
      {items.map((p) => (
        <Card key={p.slug} href={href(p)} title={p.title} meta={NEW.has(p.slug) ? <Badge tone="accent">New</Badge> : undefined}
          media={<div className="docs-pv" inert>{previewOf(p.slug)}</div>} />
      ))}
    </CardGrid>
  );
}

/** Every page as a grid of live previews: components by group, then screens and foundations, filtered by one search. */
export function Catalog({ home }: { home?: boolean }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const components = componentPages();
  const groups = GROUPS.filter((g) => g !== "Overview").map((g) => ({ id: g, label: g, items: components.filter((p) => p.group === g && match(p, q)) }));
  const rest = (["screens", "foundations"] as const).map((id) => ({ id, label: SECTIONS.find((s) => s.id === id)!.label, items: pages.filter((p) => p.section === id && match(p, q)) }));
  const all = [...groups, ...rest].filter((x) => x.items.length);
  const hits = all.reduce((n, x) => n + x.items.length, 0);
  const search = <SearchInput className="docs-cat__search" aria-label="Filter components" placeholder="Filter, e.g. date or table" value={query} onValueChange={setQuery} />;
  return (
    <section className="docs-cat" aria-label={home ? undefined : "All components"} aria-labelledby={home ? "catalog" : undefined}>
      <div className="docs-cat__bar">
        {home ? <h2 id="catalog">{components.length} components</h2> : null}
        {search}
      </div>
      {/* the docs sidebar already lists the groups on the overview page */}
      {home && (
        <nav className="docs-cat__jump" aria-label="Groups">
          {all.map((x) => <a key={x.id} href={"#" + anchor(x.id)}>{x.label}<span>{x.items.length}</span></a>)}
        </nav>
      )}
      {/* always mounted, so screen readers announce the first result count too */}
      <p className="docs-cat__count" role="status">{q ? (hits ? `${hits} matching ${hits === 1 ? "page" : "pages"}` : `Nothing matches "${query.trim()}".`) : ""}</p>
      {all.map((x) => (
        <section key={x.id} className="docs-cat__group" aria-labelledby={anchor(x.id)}>
          <h2 id={anchor(x.id)}>{x.label}</h2>
          <Tiles items={x.items} />
        </section>
      ))}
    </section>
  );
}

export const CatalogPage = () => <Catalog />;
export const HomeCatalog = () => <Catalog home />;
