import { Highlight } from "@a31labs/rax/highlight";
import { SearchInput } from "@a31labs/rax/search-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const services = ["API gateway", "Billing worker", "Search indexer", "Public API docs", "Webhook relay"];

function Filtered() {
  const [q, setQ] = useState("api");
  const shown = services.filter((s) => s.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Stack narrow>
      <SearchInput aria-label="Filter services" value={q} onValueChange={setQ} placeholder="Service name" />
      <ul>{shown.map((s) => <li key={s}><Highlight query={q}>{s}</Highlight></li>)}</ul>
    </Stack>
  );
}

export function HighlightPage() {
  return (
    <ComponentPage
      inUse={<Filtered />}
      variants={
        <Stack narrow>
          <Highlight query={["deploy", "failed"]}>Deploy 41 failed after the deploy hook timed out</Highlight>
          <Highlight query="">No query renders plain text</Highlight>
        </Stack>
      }
      code={`<SearchInput value={q} onValueChange={setQ} />
<Highlight query={q}>{row.name}</Highlight>`}
    />
  );
}
