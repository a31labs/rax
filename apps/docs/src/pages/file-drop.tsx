import { FileDrop } from "@a31labs/rax/file-drop";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Demo() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <FileDrop multiple accept=".csv,text/csv" maxSize={1e6} hint="CSV, up to 1 MB each" onFiles={setFiles}>
      {files.length > 0 && <ul style={{ margin: 0, paddingLeft: 20 }}>{files.map((f) => <li key={f.name}>{f.name}</li>)}</ul>}
    </FileDrop>
  );
}

export function FileDropPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Demo /></Stack>}
      states={
        <Stack narrow>
          <FileDrop className="rax-file-drop--over" label="Drag-over state" onFiles={() => {}} />
          <FileDrop multiple name="attachments" maxFiles={3} label="With list, name and maxFiles" defaultValue={[]} onFiles={() => {}} />
          <FileDrop invalid label="Invalid" onFiles={() => {}} />
          <FileDrop disabled label="Uploads are paused" onFiles={() => {}} />
        </Stack>
      }
      code={`<FileDrop accept=".csv" maxSize={1_000_000} hint="CSV, up to 1 MB" onFiles={upload} />`}
    />
  );
}
