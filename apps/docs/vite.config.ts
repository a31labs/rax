import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  base: process.env.DOCS_BASE ?? "/", // set DOCS_BASE when the docs are served from a sub-path
  plugins: [react()],
  resolve: {
    // always reflect source CSS, no package rebuild needed
    alias: [
      { find: "@a31labs/rax/styles.css", replacement: fileURLToPath(new URL("../../packages/rax/src/styles/styles.css", import.meta.url)) },
      { find: /^@a31labs\/rax\/([a-z-]+)$/, replacement: fileURLToPath(new URL("../../packages/rax/src/$1/index.ts", import.meta.url)) },
    ],
  },
  test: { environment: "jsdom", include: ["src/**/*.test.{ts,tsx}"], setupFiles: ["src/test-setup.ts"], css: false },
});
