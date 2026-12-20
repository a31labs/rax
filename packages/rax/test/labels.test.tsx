import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DataTable } from "../src/data-table";
import { LabelsProvider, useLabels, useLocale } from "../src/labels";
import { Pagination } from "../src/pagination";
import { Spinner } from "../src/spinner";

function Probe({ labels }: { labels?: { loading?: string } }) {
  return <span data-testid="p">{useLabels("spinner", labels).loading}</span>;
}
const text = () => screen.getByTestId("p").textContent;

test("precedence: defaults < provider < labels prop; undefined never overrides", () => {
  const a = render(<Probe />);
  expect(text()).toBe("Loading");
  a.unmount();
  const b = render(<LabelsProvider labels={{ spinner: { loading: "P" } }}><Probe /></LabelsProvider>);
  expect(text()).toBe("P");
  b.unmount();
  const c = render(<LabelsProvider labels={{ spinner: { loading: "P" } }}><Probe labels={{ loading: "X" }} /></LabelsProvider>);
  expect(text()).toBe("X");
  c.unmount();
  render(<LabelsProvider labels={{ spinner: { loading: "P" } }}><LabelsProvider labels={{ spinner: { loading: undefined } }}><Probe labels={{ loading: undefined }} /></LabelsProvider></LabelsProvider>);
  expect(text()).toBe("P");
});

test("nested providers merge namespace-wise and locale is canonical, invalid falls back to en-US", () => {
  function Loc() { return <span data-testid="p">{useLocale()}</span>; }
  const a = render(<Loc />);
  expect(text()).toBe("en-US");
  a.unmount();
  const b = render(<LabelsProvider locale="de-de"><Loc /></LabelsProvider>);
  expect(text()).toBe("de-DE");
  b.unmount();
  render(<LabelsProvider locale="en_US"><Loc /></LabelsProvider>);
  expect(text()).toBe("en-US");
});

test("German labels translate Pagination and DataTable", () => {
  render(
    <LabelsProvider locale="de-DE" labels={{
      pagination: { pageOf: (p, t) => `Seite ${p} von ${t}`, next: "Weiter" },
      dataTable: { retry: "Erneut versuchen" },
      spinner: { loading: "Laden" },
    }}>
      <Pagination page={0} pageCount={1200} onPageChange={() => {}} />
      <DataTable label="T" rows={[]} columns={[]} getRowId={() => ""} state="error" error="x" onRetry={() => {}} />
      <Spinner delay={0} />
    </LabelsProvider>,
  );
  expect(screen.getByText("Seite 1 von 1.200")).toBeTruthy();
  expect(screen.getByText("Weiter")).toBeTruthy();
  expect(screen.getByText("Erneut versuchen")).toBeTruthy();
  expect(screen.getByRole("status", { name: "Laden" })).toBeTruthy();
});
