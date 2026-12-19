import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  publicDir: false,
  plugins: [react(), {
    name: "local-editor-fonts",
    enforce: "pre",
    transform(source, id) {
      if (id.endsWith("/styles.css")) return source.replace(/^@import url\(.*\);/m, "");
    },
  }],
  build: { outDir: "dist-editor", rollupOptions: { input: "editor.html" } }
});
