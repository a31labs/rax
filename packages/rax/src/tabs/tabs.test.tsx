import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { TabPanel, Tabs } from "./tabs";

function Demo() {
  const [v, setV] = useState("a");
  return (
    <Tabs value={v} onValueChange={setV} items={[{ value: "a", label: "Overview" }, { value: "b", label: "Logs" }]}>
      <TabPanel value="a">Panel A</TabPanel><TabPanel value="b">Panel B</TabPanel>
    </Tabs>
  );
}

test("Tabs: arrow keys move selection, panel follows", async () => {
  render(<Demo />);
  const [first, second] = screen.getAllByRole("tab") as [HTMLElement, HTMLElement];
  first.focus();
  expect(first).toHaveAttribute("aria-selected", "true");
  await userEvent.keyboard("{ArrowRight}");
  expect(second).toHaveAttribute("aria-selected", "true");
  expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel B");
});
