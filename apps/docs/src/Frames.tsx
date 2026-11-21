import type { ReactNode } from "react";

export function Frames({ children }: { children: ReactNode }) {
  return (
    <div className="docs-frames">
      {(["light", "dark"] as const).map((m) => (
        <div key={m} className="docs-frame" data-mode={m}>{children}</div>
      ))}
    </div>
  );
}
