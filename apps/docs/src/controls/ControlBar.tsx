import { PRESETS, type Settings } from "./settings";

type Props = { settings: Settings; onChange: (s: Settings) => void };

export function ControlBar({ settings, onChange }: Props) {
  const { mode, density, accent } = settings;
  const set = (p: Partial<Settings>) => onChange({ ...settings, ...p });
  return (
    <div className="docs-bar" role="toolbar" aria-label="Display settings">
      <div className="docs-bar-group" role="group" aria-label="Mode">
        {(["light", "dark"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => set({ mode: m })}>{m}</button>
        ))}
      </div>
      <div className="docs-bar-group" role="group" aria-label="Accent">
        {Object.entries(PRESETS).map(([name, a]) => (
          <button key={name} type="button" aria-pressed={accent.h === a.h && accent.c === a.c && accent.al === a.al} onClick={() => set({ accent: a })}>{name}</button>
        ))}
      </div>
      <label className="docs-bar-group">
        Hue
        <input type="range" min={0} max={360} value={accent.h} onChange={(e) => set({ accent: { ...accent, h: Number(e.target.value) } })} />
      </label>
      <div className="docs-bar-group" role="group" aria-label="Density">
        {(["default", "compact"] as const).map((d) => (
          <button key={d} type="button" aria-pressed={density === d} onClick={() => set({ density: d })}>{d}</button>
        ))}
      </div>
    </div>
  );
}
