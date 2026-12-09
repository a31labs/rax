import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Line, LineChart, XAxis } from "recharts";
import { beforeAll, expect, test, vi } from "vitest";
import { ChartContainer, type ChartConfig, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, chartVar } from "./chart";

// jsdom has no layout: give every element a size and a ResizeObserver so ResponsiveContainer renders its children
beforeAll(() => {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ width: 600, height: 240 } as DOMRect);
  // Recharts 3.11.3+ reads layout sizes (client*/offset*) rather than getBoundingClientRect
  for (const [prop, value] of [["clientWidth", 600], ["clientHeight", 240], ["offsetWidth", 600], ["offsetHeight", 240]] as const)
    vi.spyOn(HTMLElement.prototype, prop, "get").mockReturnValue(value);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
});

const config = {
  requests: { label: "Requests" },
  errors: { label: "Errors", color: "danger" },
  "p 95.x": { label: "p95", color: 3 },
} satisfies ChartConfig;

const chart = (data: object[] = []) => (
  <LineChart data={data}>
    <Line dataKey="requests" stroke={chartVar("requests")} />
  </LineChart>
);

test("ChartContainer sets a CSS variable per config key; a single uncoloured series takes the accent", () => {
  render(<ChartContainer config={config} label="Traffic">{chart()}</ChartContainer>);
  const root = screen.getByRole("figure");
  expect(root.style.getPropertyValue("--rax-series-requests")).toBe("var(--rax-accent)");
  expect(root.style.getPropertyValue("--rax-series-errors")).toBe("var(--rax-danger)");
  expect(root.style.getPropertyValue("--rax-series-p-95-x")).toBe("var(--rax-chart-3)");
  expect(chartVar("p 95.x")).toBe("var(--rax-series-p-95-x)");
});

test("uncoloured keys take slots in order and never cycle", () => {
  const many = Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`s${i}`, { label: `S${i}` }]));
  render(<ChartContainer config={{ a: { label: "A", color: "accent" }, ...many }} label="x">{chart()}</ChartContainer>);
  const root = screen.getByRole("figure");
  expect(root.style.getPropertyValue("--rax-series-a")).toBe("var(--rax-accent)");
  expect(root.style.getPropertyValue("--rax-series-s0")).toBe("var(--rax-chart-1)");
  expect(root.style.getPropertyValue("--rax-series-s5")).toBe("var(--rax-chart-6)");
  expect(root.style.getPropertyValue("--rax-series-s6")).toBe("var(--rax-edge)");
});

test("accent-2 names the second accent", () => {
  render(<ChartContainer config={{ a: { label: "A", color: "accent" }, b: { label: "B", color: "accent-2" } }} label="x">{chart()}</ChartContainer>);
  expect(screen.getByRole("figure").style.getPropertyValue("--rax-series-b")).toBe("var(--rax-accent-2)");
});

test("a key named like a slot cannot shadow the slot token", () => {
  render(<ChartContainer config={{ "1": { label: "One" }, b: { label: "B" } }} label="x">{chart()}</ChartContainer>);
  const root = screen.getByRole("figure");
  expect(root.style.getPropertyValue("--rax-series-1")).toBe("var(--rax-chart-1)");
  expect(root.style.getPropertyValue("--rax-chart-1")).toBe("");
});

test("ChartContainer has a figure role and name", () => {
  render(<ChartContainer config={config} label="Traffic" className="mine">{chart()}</ChartContainer>);
  expect(screen.getByRole("figure", { name: "Traffic" })).toHaveClass("rax-chart", "mine");
});

test("ChartContainer with empty data renders at its height", () => {
  expect(() => render(<ChartContainer config={config} label="Traffic">{chart([])}</ChartContainer>)).not.toThrow();
  const root = screen.getByRole("figure");
  expect(root.style.height).toBe("240px");
  expect(root.querySelector("svg.recharts-surface")).toBeInTheDocument();
});

test("ChartTooltipContent shows config labels and formatted values", () => {
  const payload = [{ dataKey: "requests", value: 1200 }, { dataKey: "unknown", value: 3 }] as never;
  render(
    <ChartContainer config={config} label="Traffic">
      <ChartTooltipContent active label="Mon" payload={payload} formatter={(v) => v.toLocaleString("en")} />
    </ChartContainer>,
  );
  const tip = document.querySelector(".rax-chart-tooltip") as HTMLElement;
  for (const text of ["Mon", "Requests", "1,200", "unknown", "3"]) expect(tip).toHaveTextContent(text);
  const keys = tip.querySelectorAll<HTMLElement>(".rax-chart-tooltip__key");
  expect(keys[0]!.style.background).toBe("var(--rax-series-requests)");
  expect(keys[1]!.style.background).toBe("var(--rax-edge)");
});

test("ChartTooltipContent renders nothing when inactive, and hideLabel drops the label", () => {
  const payload = [{ dataKey: "requests", value: 1 }] as never;
  const { container, rerender } = render(<ChartTooltipContent label="Mon" payload={payload} />);
  expect(container).toBeEmptyDOMElement();
  rerender(<ChartTooltipContent active hideLabel label="Mon" payload={payload} />);
  expect(container).not.toHaveTextContent("Mon");
});

test("labelFormatter formats the tooltip heading only", () => {
  const payload = [{ dataKey: "requests", value: 1 }] as never;
  const labelFormatter = vi.fn((l: unknown) => `Week of ${String(l)}`);
  render(
    <ChartContainer config={config} label="x">
      <ChartTooltipContent active label="Mon" payload={payload} labelFormatter={labelFormatter} />
    </ChartContainer>,
  );
  expect(document.querySelector(".rax-chart-tooltip__label")).toHaveTextContent("Week of Mon");
  expect(labelFormatter).toHaveBeenCalledWith("Mon", payload);
});

test("ChartTooltip passes labelFormatter through to the content", async () => {
  render(
    <ChartContainer config={config} label="Traffic">
      <LineChart data={[{ d: "Mon", requests: 1 }, { d: "Tue", requests: 2 }]}>
        <XAxis dataKey="d" />
        <Line dataKey="requests" />
        <ChartTooltip defaultIndex={1} labelFormatter={(l) => `Day ${String(l)}`} />
      </LineChart>
    </ChartContainer>,
  );
  expect(await screen.findByText("Day Tue")).toHaveClass("rax-chart-tooltip__label");
});

test("ChartLegendContent lists config labels", () => {
  const payload = [{ value: "requests", dataKey: "requests" }, { value: "Errors", dataKey: "errors" }] as never;
  render(
    <ChartContainer config={config} label="Traffic">
      <ChartLegendContent payload={payload} />
    </ChartContainer>,
  );
  expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual(["Requests", "Errors"]);
});

test("ChartLegend and ChartTooltip work as children of a Recharts chart", () => {
  render(
    <ChartContainer config={config} label="Traffic">
      <LineChart data={[{ d: "Mon", requests: 1 }, { d: "Tue", requests: 2 }]}>
        <Line dataKey="requests" stroke={chartVar("requests")} />
        <ChartTooltip />
        <ChartLegend />
      </LineChart>
    </ChartContainer>,
  );
  expect(screen.getByRole("listitem")).toHaveTextContent("Requests");
});

test("prototype names are series keys like any other", () => {
  const payload = [{ dataKey: "constructor", value: 1 }, { dataKey: "toString", value: 2 }] as never;
  render(
    <ChartContainer config={{ constructor: { label: "Builds" }, b: { label: "B" } }} label="x">
      <ChartTooltipContent active payload={payload} />
    </ChartContainer>,
  );
  const names = [...document.querySelectorAll(".rax-chart-tooltip__name")].map((n) => n.textContent);
  expect(names).toEqual(["Builds", "toString"]);
  const keys = document.querySelectorAll<HTMLElement>(".rax-chart-tooltip__key");
  expect(keys[0]!.style.background).toBe("var(--rax-series-constructor)");
  expect(keys[1]!.style.background).toBe("var(--rax-edge)");
});

test("missing values show a dash, ranges join with one", () => {
  const payload = [{ dataKey: "requests", value: null }, { dataKey: "errors", value: [1, 2000] }] as never;
  render(
    <ChartContainer config={config} label="x">
      <ChartTooltipContent active payload={payload} formatter={(v) => v.toLocaleString("en")} />
    </ChartContainer>,
  );
  const values = [...document.querySelectorAll(".rax-chart-tooltip__value")].map((n) => n.textContent);
  expect(values).toEqual(["–", "1–2,000"]);
});

test("ChartContainer renders on the server at its height", () => {
  let html = "";
  expect(() => { html = renderToString(<ChartContainer config={config} label="Traffic" height={300}>{chart([{ requests: 1 }])}</ChartContainer>); }).not.toThrow();
  expect(html).toContain('role="figure"');
  expect(html).toMatch(/height:300px/);
});
