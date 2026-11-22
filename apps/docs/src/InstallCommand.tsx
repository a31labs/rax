import { useSyncExternalStore } from "react";
import { CodeBlock } from "@a31labs/rax/code-block";
import { CopyField } from "@a31labs/rax/copy-field";
import { SegmentedControl } from "@a31labs/rax/segmented-control";

const CMDS = { pnpm: "pnpm add", npm: "npm install", yarn: "yarn add", bun: "bun add" } as const;
type Pm = keyof typeof CMDS;
const KEY = "rax-docs-pm";
const items = (Object.keys(CMDS) as Pm[]).map((value) => ({ value, label: value }));

const read = (): Pm => {
  try { const v = localStorage.getItem(KEY); return v && v in CMDS ? (v as Pm) : "pnpm"; } catch { return "pnpm"; }
};
let current = read();
const subs = new Set<() => void>();
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
function setPm(v: Pm) {
  current = v;
  try { localStorage.setItem(KEY, v); } catch { /* blocked storage: choice stays in memory */ }
  subs.forEach((f) => f());
}
/** test hook: re-read storage, as a fresh page load would */
export const reloadPm = () => { current = read(); subs.forEach((f) => f()); };

export function InstallCommand({ pkg, block, className }: { pkg: string; block?: boolean; className?: string }) {
  const pm = useSyncExternalStore(subscribe, () => current, () => "pnpm" as Pm);
  const cmd = `${CMDS[pm]} ${pkg}`;
  return (
    <div className={`docs-install ${className ?? ""}`}>
      <SegmentedControl value={pm} onValueChange={setPm} items={items} label="Package manager" />
      {block ? <CodeBlock code={cmd} /> : <CopyField label="Install command" value={cmd} />}
    </div>
  );
}
