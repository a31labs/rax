import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/button/index.ts", "src/icon-button/index.ts", "src/spinner/index.ts", "src/field/index.ts", "src/input/index.ts", "src/textarea/index.ts", "src/select/index.ts", "src/checkbox/index.ts", "src/radio/index.ts", "src/switch/index.ts", "src/alert/index.ts", "src/separator/index.ts", "src/skeleton/index.ts", "src/avatar/index.ts", "src/kbd/index.ts", "src/badge/index.ts", "src/tabs/index.ts", "src/segmented-control/index.ts", "src/breadcrumbs/index.ts", "src/panel/index.ts", "src/stat/index.ts", "src/key-value-list/index.ts", "src/empty-state/index.ts", "src/page-header/index.ts", "src/dialog/index.ts", "src/confirm-dialog/index.ts", "src/popover/index.ts", "src/menu/index.ts", "src/tooltip/index.ts", "src/toast/index.ts", "src/copy-field/index.ts", "src/app-shell/index.ts", "src/pagination/index.ts", "src/data-table/index.ts", "src/filter-bar/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom", "lucide-react"],
  banner: { js: '"use client";' },
});
