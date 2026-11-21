import { IconButton } from "@a31labs/rax/icon-button";
import { Popover } from "@a31labs/rax/popover";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Moon, Sun } from "lucide-react";
import type { CSSProperties } from "react";
import { PRESETS, type Accent, type Settings } from "./settings";

type Props = { settings: Settings; onChange: (s: Settings) => void };

const same = (a: Accent, b: Accent) => a.h === b.h && a.c === b.c && a.al === b.al;
// each swatch is its own mode scope with the preset's inputs, so --rax-accent recomputes to the preset colour
const inputs = (a: Accent) => ({ "--rax-h": a.h, "--rax-c": a.c, "--rax-al": a.al, "--rax-al-dark": a.alDark }) as CSSProperties;

export function HeaderControls({ settings, onChange }: Props) {
  const { mode, density, accent } = settings;
  const set = (p: Partial<Settings>) => onChange({ ...settings, ...p });
  return (
    <>
      <IconButton variant="ghost" label="Dark mode" aria-pressed={mode === "dark"} icon={mode === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />} onClick={() => set({ mode: mode === "dark" ? "light" : "dark" })} />
      <Popover className="docs-settings" ref={(el) => el?.setAttribute("aria-label", "Display settings")} trigger={<IconButton variant="ghost" label="Accent and density" icon={<span className="docs-dot" aria-hidden />} />}>
        <div className="docs-settings__group">
          <span className="docs-settings__label" id="docs-accent">Accent</span>
          <div className="docs-swatches" role="group" aria-labelledby="docs-accent">
            {Object.entries(PRESETS).map(([name, a]) => (
              <button key={name} type="button" className="docs-swatch-btn" aria-label={name} title={name} aria-pressed={same(accent, a)} data-mode={mode} style={inputs(a)} onClick={() => set({ accent: a })} />
            ))}
          </div>
        </div>
        <label className="docs-settings__group">
          <span className="docs-settings__label">Hue</span>
          <input className="docs-range" type="range" min={0} max={360} value={accent.h} onChange={(e) => set({ accent: { ...accent, h: Number(e.target.value) } })} />
        </label>
        <div className="docs-settings__group">
          <span className="docs-settings__label">Density</span>
          <SegmentedControl label="Density" value={density} onValueChange={(d) => set({ density: d })} items={[{ value: "default", label: "Default" }, { value: "compact", label: "Compact" }]} />
        </div>
      </Popover>
    </>
  );
}
