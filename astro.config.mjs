// @ts-check
import { defineConfig } from "astro/config";

import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  site: "https://caisman24.github.io",
  integrations: [react()],
  trailingSlash: "never",
  build: {
    format: "file", // outputs dist/about.html instead of dist/about/index.html
  },

  vite: {
    plugins: [tailwindcss()],
  },
});
