import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// base "./" keeps asset URLs relative for GitHub Pages project sites.
export default defineConfig({
  base: "./",
  plugins: [react()],
  assetsInclude: ["**/*.txt", "**/*.py"],
});
