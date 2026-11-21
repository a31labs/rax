import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/button/index.ts", "src/icon-button/index.ts", "src/spinner/index.ts", "src/field/index.ts", "src/input/index.ts", "src/textarea/index.ts", "src/select/index.ts", "src/checkbox/index.ts", "src/radio/index.ts", "src/switch/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom", "lucide-react"],
});
