import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://majkey25.github.io",
  base: "/paste-to-download/",
  build: { inlineStylesheets: "never" },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
