import { ThemeToggle, useMode } from "@a31labs/rax/theme-toggle";
import { ComponentPage, Row } from "../ComponentPage";

function ModeReadout() {
  const { mode, resolved } = useMode();
  return <span>Page mode: {mode} (resolved {resolved})</span>;
}

export function ThemeTogglePage() {
  return (
    <ComponentPage
      inUse={<Row><ThemeToggle /><ModeReadout /></Row>}
      code={`<ThemeToggle />  // const { mode, resolved, setMode } = useMode();
// in the head, to avoid a flash:
<script dangerouslySetInnerHTML={{ __html: modeScript }} />`}
    />
  );
}
