import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const raxVersion: string = JSON.parse(readFileSync(new URL("../../packages/rax/package.json", import.meta.url), "utf8")).version;

export default defineConfig({
  base: process.env.DOCS_BASE ?? "/", // set DOCS_BASE when the docs are served from a sub-path
  plugins: [react()],
  define: { __RAX_VERSION__: JSON.stringify(raxVersion) }, // the version the docs were built from, shown in the header and footer
  resolve: {
    // always reflect source CSS, no package rebuild needed
    alias: [
      { find: "@a31labs/rax/styles.css", replacement: fileURLToPath(new URL("../../packages/rax/src/styles/styles.css", import.meta.url)) },
      { find: /^@a31labs\/rax\/([a-z-]+)$/, replacement: fileURLToPath(new URL("../../packages/rax/src/$1/index.ts", import.meta.url)) },
    ],
  },
  test: { environment: "jsdom", include: ["src/**/*.test.{ts,tsx}"], setupFiles: ["src/test-setup.ts"], css: false },
});
