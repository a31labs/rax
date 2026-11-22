import { createContext, type ReactNode, useContext, useState } from "react";

/** Receives each page's code snippet while prerendering, for the markdown twins. */
export const CodeSink = createContext<((code: string) => void) | null>(null);

type Props = { inUse: ReactNode; variants?: ReactNode; states?: ReactNode; code: string; children?: ReactNode };

/** Template for a component page: example in use first, then compact variants and states, extra sections, code on demand. */
export function ComponentPage({ inUse, variants, states, code, children }: Props) {
  useContext(CodeSink)?.(code);
  return (
    <>
      <Section title="In use" stage>{inUse}</Section>
      {variants && <Section title="Variants">{variants}</Section>}
      {states && <Section title="States">{states}</Section>}
      {children}
      <details className="docs-code">
        <summary>Code</summary>
        <pre><code>{code}</code></pre>
      </details>
    </>
  );
}

export function Section({ title, note, stage, children }: { title: string; note?: ReactNode; stage?: boolean; children: ReactNode }) {
  return (
    <section className="docs-section">
      <h2>{title}</h2>
      {note && <p className="docs-note">{note}</p>}
      <div className={stage ? "docs-demo docs-demo--stage" : "docs-demo"}>{children}</div>
    </section>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className="docs-row">{children}</div>;
export const Stack = ({ narrow, children }: { narrow?: boolean; children: ReactNode }) => <div className={narrow ? "docs-stack docs-stack--narrow" : "docs-stack"}>{children}</div>;

/** Holds a floating layer shown open for review. The transform makes position:fixed children resolve against this box. */
// `inline` drops the transform, so a Select positions its popup against the viewport as in an app; docs CSS pins the dialog instead.
export function Host({ height = 300, inline, children }: { height?: number; inline?: boolean; children: (c: HTMLElement | null) => ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return <div ref={setEl} className={inline ? "docs-host docs-host--inline" : "docs-host"} style={{ height }}>{el && children(el)}</div>;
}
