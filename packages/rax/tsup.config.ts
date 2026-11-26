import { defineConfig } from "tsup";

// Declarations come from tsc (tsconfig.build.json) plus scripts/fix-dts.mjs, not from tsup: its dts worker grew by about
// 130MB per entry and at 68 entries needed nearly 9GB and minutes on CI, where tsc takes seconds and 0.5GB.
export default defineConfig({
  entry: ["src/index.ts", "src/button/index.ts", "src/link/index.ts", "src/icon-button/index.ts", "src/spinner/index.ts", "src/field/index.ts", "src/input/index.ts", "src/textarea/index.ts", "src/select/index.ts", "src/checkbox/index.ts", "src/radio/index.ts", "src/switch/index.ts", "src/alert/index.ts", "src/separator/index.ts", "src/skeleton/index.ts", "src/avatar/index.ts", "src/kbd/index.ts", "src/badge/index.ts", "src/tabs/index.ts", "src/segmented-control/index.ts", "src/breadcrumbs/index.ts", "src/panel/index.ts", "src/stat/index.ts", "src/key-value-list/index.ts", "src/empty-state/index.ts", "src/page-header/index.ts", "src/dialog/index.ts", "src/confirm-dialog/index.ts", "src/popover/index.ts", "src/menu/index.ts", "src/tooltip/index.ts", "src/toast/index.ts", "src/copy-field/index.ts", "src/copy-button/index.ts", "src/app-shell/index.ts", "src/sidebar-shell/index.ts", "src/rail-shell/index.ts", "src/pagination/index.ts", "src/data-table/index.ts", "src/filter-bar/index.ts", "src/search-input/index.ts", "src/combobox/index.ts", "src/tag-input/index.ts", "src/color-input/index.ts", "src/file-drop/index.ts", "src/accordion/index.ts", "src/drawer/index.ts", "src/theme-toggle/index.ts", "src/steps/index.ts", "src/timeline/index.ts", "src/progress/index.ts", "src/bar-list/index.ts", "src/sparkline/index.ts", "src/tracker/index.ts", "src/relative-time/index.ts", "src/code-block/index.ts", "src/tile-group/index.ts", "src/chip-group/index.ts", "src/card/index.ts", "src/selection-bar/index.ts", "src/sortable-list/index.ts", "src/chart/index.ts", "src/date-picker/index.ts", "src/number-input/index.ts", "src/password-input/index.ts", "src/slider/index.ts", "src/otp-input/index.ts", "src/aura/index.ts", "src/indicator/index.ts", "src/highlight/index.ts"],
  format: ["esm"],
  dts: false,
  clean: true,
  external: ["react", "react-dom", "lucide-react", "recharts", "react-day-picker"],
  banner: { js: '"use client";' },
});
