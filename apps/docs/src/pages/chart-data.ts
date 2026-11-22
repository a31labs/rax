import type { ChartConfig } from "@a31labs/rax/chart";

/** Deterministic daily traffic: a weekly rhythm plus a slow rise, so the same chart renders in every test and screenshot. */
export const traffic = (days: number) =>
  Array.from({ length: days }, (_, i) => {
    const d = new Date(Date.UTC(2026, 10, 22 - (days - 1 - i)));
    const week = [0.8, 1.05, 1.1, 1.08, 1.0, 0.7, 0.62][d.getUTCDay()]!;
    const requests = Math.round((38000 + i * (days > 30 ? 90 : 220)) * week);
    return {
      day: d.toLocaleDateString("en", { month: "short", day: "numeric", timeZone: "UTC" }),
      requests,
      cached: Math.round(requests * 0.58),
      errors: Math.round(requests * (0.004 + ((i * 7) % 5) / 1500)),
    };
  });
export const thirty = traffic(30);

export const trafficConfig = { requests: { label: "Requests" } } satisfies ChartConfig;
export const stackedConfig = { cached: { label: "Cached" }, requests: { label: "Uncached" } } satisfies ChartConfig;

export const weekdays = [
  { day: "Mon", deploys: 14, rollbacks: 1 },
  { day: "Tue", deploys: 22, rollbacks: 2 },
  { day: "Wed", deploys: 19, rollbacks: 0 },
  { day: "Thu", deploys: 24, rollbacks: 3 },
  { day: "Fri", deploys: 11, rollbacks: 1 },
  { day: "Sat", deploys: 3, rollbacks: 0 },
  { day: "Sun", deploys: 2, rollbacks: 0 },
];
export const deployConfig = { deploys: { label: "Deploys" }, rollbacks: { label: "Rollbacks" } } satisfies ChartConfig;

export const errorShare = [
  { service: "gateway", errors: 412 },
  { service: "worker", errors: 268 },
  { service: "auth", errors: 96 },
  { service: "billing", errors: 74 },
  { service: "search", errors: 31 },
];
export const errorConfig = Object.fromEntries(errorShare.map((s) => [s.service, { label: s.service }])) satisfies ChartConfig;
export const errorTotal = errorShare.reduce((a, s) => a + s.errors, 0);

export const fmt = new Intl.NumberFormat("en");
export const compact = new Intl.NumberFormat("en", { notation: "compact" });
