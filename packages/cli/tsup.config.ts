import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts", "src/bin/claudemd-gen.ts"],
  format: ["esm"],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  outDir: "dist",
  banner: {
    js: "",
  },
});
