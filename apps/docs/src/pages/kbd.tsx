import { Kbd } from "@a31labs/rax/kbd";
import { ComponentPage, Row } from "../ComponentPage";

export function KbdPage() {
  return (
    <ComponentPage
      inUse={<p className="docs-flat">Press <Kbd>⌘K</Kbd> to search, <Kbd>Esc</Kbd> to close.</p>}
      variants={<Row><Kbd>⌘K</Kbd><Kbd>Ctrl</Kbd><Kbd>Enter</Kbd><Kbd>Esc</Kbd></Row>}
      code={`<Kbd>⌘K</Kbd>`}
    />
  );
}
