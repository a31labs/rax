import { CodeBlock } from "@a31labs/rax/code-block";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";
import { createContext, type ReactNode, useContext, useState } from "react";

/** Receives each page's code snippet while prerendering, for the markdown twins. */
export const CodeSink = createContext<((code: string) => void) | null>(null);

type Props = { inUse: ReactNode; variants?: ReactNode; states?: ReactNode; code: string; children?: ReactNode };

/** Template for a component page: example in use first, then compact variants and states, extra sections, code on demand. */
export function ComponentPage({ inUse, variants, states, code, children }: Props) {
  useContext(CodeSink)?.(code);
  return (
    <>
      <InUse code={code}>{inUse}</InUse>
      {variants && <Section title="Variants">{variants}</Section>}
      {states && <Section title="States">{states}</Section>}
      {children}
    </>
  );
}

/** The first example, with its code one tab away. */
function InUse({ code, children }: { code: string; children: ReactNode }) {
  const [tab, setTab] = useState("preview");
  return (
    <section className="docs-section docs-inuse">
      <h2>In use</h2>
      <Tabs value={tab} onValueChange={setTab} items={[{ value: "preview", label: "Preview" }, { value: "code", label: "Code" }]}>
        <TabPanel value="preview" className="docs-demo docs-demo--stage">{children}</TabPanel>
        {/* kept mounted (hidden), so the snippet is in the prerendered HTML */}
        <TabPanel value="code" keepMounted><CodeBlock code={code} language="tsx" /></TabPanel>
      </Tabs>
    </section>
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
