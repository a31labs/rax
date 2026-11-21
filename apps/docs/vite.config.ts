import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // always reflect source CSS, no package rebuild needed
    alias: { "@a31labs/rax/styles.css": fileURLToPath(new URL("../../packages/rax/src/styles/styles.css", import.meta.url)) },
  },
  test: { environment: "jsdom", include: ["src/**/*.test.{ts,tsx}"], css: false },
});
