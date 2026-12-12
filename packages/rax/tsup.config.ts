import { defineConfig } from "tsup";

// Declarations come from tsc (tsconfig.build.json) plus scripts/fix-dts.mjs, not from tsup: its dts worker grew by about
// 130MB per entry and at 68 entries needed nearly 9GB and minutes on CI, where tsc takes seconds and 0.5GB.
export default defineConfig({
  entry: ["src/index.ts", "src/*/index.ts"], // every component folder; lib and styles have no index.ts
  format: ["esm"],
  dts: false,
  clean: true,
  external: ["react", "react-dom", "lucide-react", "recharts", "react-day-picker"],
  banner: { js: '"use client";' },
});
