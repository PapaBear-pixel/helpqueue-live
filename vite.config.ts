import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE is set to /helpqueue-live/ for the GitHub Pages project site build.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: loadEnv(mode, ".", "").VITE_BASE ?? "/",
}));
