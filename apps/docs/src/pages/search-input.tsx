import { Field } from "@a31labs/rax/field";
import { SearchInput } from "@a31labs/rax/search-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Search() {
  const [v, setV] = useState("");
  return <Field label="Search" hint="Escape clears"><SearchInput value={v} onValueChange={setV} placeholder="Service name" /></Field>;
}

export function SearchInputPage() {
  const noop = () => {};
  return (
    <ComponentPage
      inUse={<Stack narrow><Search /></Stack>}
      states={
        <Stack narrow>
          <Field label="Filled"><SearchInput value="api" onValueChange={noop} /></Field>
          <Field label="Loading"><SearchInput value="api" onValueChange={noop} loading /></Field>
          <Field label="Disabled"><SearchInput value="" onValueChange={noop} disabled /></Field>
        </Stack>
      }
      code={`<SearchInput aria-label="Search" value={q} onValueChange={setQ} loading={pending} />`}
    />
  );
}
