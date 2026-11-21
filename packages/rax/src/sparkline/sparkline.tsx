import type { ComponentProps } from "react";
import { cx } from "../lib/cx";

export type SparklineProps = {
  data: number[];
  width?: number;
  height?: number;
  label: string;
  area?: boolean;
} & Omit<ComponentProps<"svg">, "children" | "width" | "height">;

// inset by half the stroke so the line is never clipped at the edges
const PAD = 1;

export function points(data: number[], width: number, height: number): [number, number][] {
  if (!data.length) return [];
  const min = Math.min(...data), span = Math.max(...data) - min;
  const w = width - 2 * PAD, h = height - 2 * PAD;
  const y = (v: number) => PAD + (span ? h - ((v - min) / span) * h : h / 2); // flat line sits in the middle
  if (data.length === 1) return [[PAD, y(data[0]!)], [width - PAD, y(data[0]!)]];
  return data.map((v, i) => [PAD + (i / (data.length - 1)) * w, y(v)]);
}

export function Sparkline({ data, width = 96, height = 24, label, area, className, ...rest }: SparklineProps) {
  const pts = points(data, width, height);
  const line = pts.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  return (
    <svg
      {...rest}
      role="img"
      aria-label={label}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cx("rax-spark", className)}
    >
      {pts.length > 0 && area && <polygon className="rax-spark__area" points={`${PAD},${height} ${line} ${width - PAD},${height}`} />}
      {pts.length > 0 && <polyline className="rax-spark__line" points={line} />}
    </svg>
  );
}
