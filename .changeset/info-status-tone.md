---
"@a31labs/rax": minor
---

An `info` status tone, so informational states get a glyph like the other statuses.

- New tokens `--rax-info`, `--rax-info-soft` and `--rax-info-ink` (a fixed cyan-blue, hue 230, apart from any accent), also in the Tailwind bridge as `info`, `info-soft` and `info-ink`.
- Badge takes `tone="info"` with the solid Info glyph. Timeline, Progress, Panel and Stat `iconTone`, and chart `color` take `info` too.
- Alert and Toast `info` use the info colours instead of the accent (the Alert glyph was ink, it is now info-ink).
- Timeline status glyphs are drawn in the status ink colour; light `--rax-warn` was under 3:1 on the surface.
- DESIGN.md maps log levels onto status tones: fatal/error `danger`, warning `warn`, info `info`, debug/trace `idle`.
