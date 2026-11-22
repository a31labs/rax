import { type ComponentProps, type CSSProperties, createContext, type ReactElement, type ReactNode, useContext } from "react";
import { Legend, type LegendPayload, ResponsiveContainer, Tooltip, type TooltipPayload } from "recharts";
import { cx } from "../lib/cx";

export type ChartColor = "accent" | "accent-2" | "ok" | "warn" | "danger" | "info" | "neutral" | 1 | 2 | 3 | 4 | 5 | 6 | (string & {});
export type ChartConfig = Record<string, { label: string; color?: ChartColor }>;

const NEUTRAL = "var(--rax-edge)";
const NAMED: Record<string, string> = { accent: "var(--rax-accent)", "accent-2": "var(--rax-accent-2)", ok: "var(--rax-ok)", warn: "var(--rax-warn)", danger: "var(--rax-danger)", info: "var(--rax-info)", neutral: NEUTRAL };

const safeKey = (key: string) => key.replace(/[^a-zA-Z0-9_-]/g, "-");
export const chartVar = (key: string) => `var(--rax-series-${safeKey(key)})`;

const toCss = (c: ChartColor) => (typeof c === "number" ? `var(--rax-chart-${c})` : (NAMED[c] ?? c));

const ChartContext = createContext<ChartConfig>({});
export const useChartConfig = () => useContext(ChartContext);

export type ChartContainerProps = {
  config: ChartConfig;
  /** Height in px, default 240. */
  height?: number;
  /** Accessible name of the figure. */
  label: string;
  children: ReactElement;
} & Omit<ComponentProps<"div">, "children">;

export function ChartContainer({ config, height = 240, label, children, className, style, ...rest }: ChartContainerProps) {
  const vars: Record<string, string> = {};
  const entries = Object.entries(config);
  const single = entries.filter(([, s]) => s.color == null).length === 1;
  let slot = 0;
  // one uncoloured series takes the accent; several take slots 1..6 in config order, past 6 neutral, never cycled
  for (const [key, { color }] of entries)
    vars[`--rax-series-${safeKey(key)}`] = toCss(color ?? (single ? "accent" : ++slot <= 6 ? (slot as ChartColor) : "neutral"));
  return (
    <ChartContext.Provider value={config}>
      <div {...rest} role="figure" aria-label={label} className={cx("rax-chart", className)} style={{ ...vars, height, ...style } as CSSProperties}>
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

// a payload item names its series by `name` (pie slices) or `dataKey`; a key missing from the config shows raw and neutral
function series(config: ChartConfig, item: { name?: unknown; dataKey?: unknown; value?: unknown }, nameField: "name" | "value") {
  const candidates = [item[nameField], item.dataKey].filter((k) => k != null).map(String);
  const key = candidates.find((k) => Object.hasOwn(config, k));
  return key != null ? { key, label: config[key]!.label, color: chartVar(key) } : { key: candidates[0] ?? "", label: candidates[0] ?? "", color: NEUTRAL };
}

// missing values show the DataTable dash; Recharts range values are [low, high] pairs
function show(value: unknown, key: string, formatter?: (value: number, key: string) => ReactNode): ReactNode {
  if (value == null) return "–";
  if (Array.isArray(value)) return value.map((v) => show(v, key, formatter)).reduce<ReactNode[]>((out, v, i) => (i ? [...out, "–", v] : [v]), []);
  return formatter ? formatter(value as number, key) : String(value);
}

export type ChartTooltipContentProps = {
  active?: boolean;
  payload?: TooltipPayload;
  label?: ReactNode;
  formatter?: (value: number, key: string) => ReactNode;
  /** Formats the heading only (Recharts' signature), so axis ticks can stay short. */
  labelFormatter?: (label: ReactNode, payload: TooltipPayload) => ReactNode;
  hideLabel?: boolean;
};

export function ChartTooltipContent({ active, payload, label, formatter, labelFormatter, hideLabel }: ChartTooltipContentProps) {
  const config = useChartConfig();
  if (!active || !payload?.length) return null;
  const heading = labelFormatter && label != null && label !== "" ? labelFormatter(label, payload) : label;
  return (
    <div className="rax-chart-tooltip">
      {!hideLabel && heading != null && heading !== "" && <div className="rax-chart-tooltip__label">{heading}</div>}
      {payload.map((item, i) => {
        const s = series(config, item, "name");
        return (
          <div key={`${s.key}-${i}`} className="rax-chart-tooltip__row">
            <span className="rax-chart-tooltip__key" style={{ background: s.color }} aria-hidden />
            <span className="rax-chart-tooltip__name">{s.label}</span>
            <span className="rax-chart-tooltip__value">{show(item.value, s.key, formatter)}</span>
          </div>
        );
      })}
    </div>
  );
}

// a constant sort key keeps the drawing order (the default sorts by name)
export function ChartTooltip(props: ComponentProps<typeof Tooltip>) {
  return <Tooltip content={<ChartTooltipContent />} isAnimationActive={false} itemSorter={() => 0} {...props} />;
}

export type ChartLegendContentProps = { payload?: readonly LegendPayload[] };

export function ChartLegendContent({ payload }: ChartLegendContentProps) {
  const config = useChartConfig();
  if (!payload?.length) return null;
  return (
    <ul className="rax-chart-legend">
      {payload.map((item, i) => {
        const s = series(config, item, "value");
        return (
          <li key={`${s.key}-${i}`} className="rax-chart-legend__item">
            <span className="rax-chart-legend__key" style={{ background: s.color }} aria-hidden />
            {s.label}
          </li>
        );
      })}
    </ul>
  );
}

export function ChartLegend(props: ComponentProps<typeof Legend>) {
  // itemSorter null: items follow the drawing order instead of alphabetical
  return <Legend content={<ChartLegendContent />} itemSorter={null} {...props} />;
}
