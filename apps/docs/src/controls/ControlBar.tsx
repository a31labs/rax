import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { PRESETS, type Settings } from "./settings";

type Props = { settings: Settings; onChange: (s: Settings) => void };

export function ControlBar({ settings, onChange }: Props) {
  const { mode, density, accent } = settings;
  const set = (p: Partial<Settings>) => onChange({ ...settings, ...p });
  return (
    <div className="docs-bar" role="toolbar" aria-label="Display settings">
      <SegmentedControl label="Mode" value={mode} onValueChange={(m) => set({ mode: m })} items={[{ value: "light", label: "light" }, { value: "dark", label: "dark" }]} />
      <div className="docs-bar-group" role="group" aria-label="Accent">
        {Object.entries(PRESETS).map(([name, a]) => (
          <button key={name} type="button" aria-pressed={accent.h === a.h && accent.c === a.c && accent.al === a.al} onClick={() => set({ accent: a })}>{name}</button>
        ))}
      </div>
      <label className="docs-bar-group">
        Hue
        <input type="range" min={0} max={360} value={accent.h} onChange={(e) => set({ accent: { ...accent, h: Number(e.target.value) } })} />
      </label>
      <SegmentedControl label="Density" value={density} onValueChange={(d) => set({ density: d })} items={[{ value: "default", label: "default" }, { value: "compact", label: "compact" }]} />
    </div>
  );
}
