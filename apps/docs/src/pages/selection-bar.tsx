import { Button } from "@a31labs/rax/button";
import { SelectionBar } from "@a31labs/rax/selection-bar";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

export function SelectionBarPage() {
  const [n, setN] = useState(3);
  return (
    <ComponentPage
      inUse={
        <Stack>
          <SelectionBar count={n} label="files selected" onClear={() => setN(0)}>
            <Button size="sm">Move</Button><Button size="sm" variant="danger">Delete</Button>
          </SelectionBar>
          {!n && <Button size="sm" onClick={() => setN(3)}>Select 3 files</Button>}
        </Stack>
      }
      code={`<SelectionBar count={selected.size} onClear={clear}><Button size="sm">Delete</Button></SelectionBar>`}
    />
  );
}
