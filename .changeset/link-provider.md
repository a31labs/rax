---
"@a31labs/rax": minor
---

`LinkProvider` in `@a31labs/rax/link` sets the link that ButtonLink, Menu, Card, the shells, Breadcrumbs and BarList render for their `href`s, so an app plugs in its router once. A `renderLink` prop still wins; without a provider links stay plain `<a>`. Breadcrumbs and BarList links now go through it too.
