import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the build run from GitHub Pages sub-paths
export default defineConfig({
  base: "./",
  plugins: [react()],
});
