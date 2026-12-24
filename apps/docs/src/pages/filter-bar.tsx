import { FilterBar } from "@a31labs/rax/filter-bar";
import { Select } from "@a31labs/rax/select";
import { useState } from "react";
import { ComponentPage } from "../ComponentPage";

const regions = [{ value: "all", label: "All regions" }, { value: "eu", label: "eu-central" }, { value: "us", label: "us-east" }];

function Live() {
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("all");
  return (
    <FilterBar query={q} onQueryChange={setQ} placeholder="Filter services" active={region === "all" ? 0 : 1}>
      <Select aria-label="Region" value={region} onValueChange={setRegion} items={regions} />
    </FilterBar>
  );
}

export function FilterBarPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      code={`<FilterBar query={query} onQueryChange={setQuery} placeholder="Filter services" active={region === "all" ? 0 : 1}>
  <Select aria-label="Region" value={region} onValueChange={setRegion} items={regions} />
</FilterBar>`}
    />
  );
}
