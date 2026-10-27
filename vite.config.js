import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { SITE_URL } from "./src/config/site.js";

// absolute URLs in index.html (share previews, canonical) come from one place: src/config/site.js
const siteUrl = () => ({
  name: "dudu-site-url",
  // before Vite's own %ENV% replacement, which would warn about an unknown variable
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%SITE_URL%", SITE_URL) },
});

export default defineConfig({
  plugins: [react(), siteUrl()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    rolldownOptions: {
      output: {
        // libraries in their own chunks: smaller app chunk, cached across deploys
        codeSplitting: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|cookie|set-cookie-parser)[\\/]/ },
            { name: "motion", test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
});
