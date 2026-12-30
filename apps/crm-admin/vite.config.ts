import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "path";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    strictPort: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@my-project/hero-stage/styles.css": path.resolve(
        __dirname,
        "../../packages/hero-stage/src/hero-stage.css",
      ),
      "@my-project/hero-stage": path.resolve(
        __dirname,
        "../../packages/hero-stage/src/index.ts",
      ),
    },
    dedupe: ["react", "react-dom"],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("recharts") || id.includes("d3-")) {
            return "vendor-charts";
          }
          if (id.includes("@phosphor-icons")) {
            return "vendor-icons";
          }
          if (id.includes("@radix-ui") || id.includes("floating-ui")) {
            return "vendor-radix";
          }
          if (id.includes("@tanstack")) {
            return "vendor-query";
          }
          if (id.includes("react-router") || id.includes("@remix-run")) {
            return "vendor-router";
          }
          if (
            id.includes("axios") ||
            id.includes("zustand") ||
            id.includes("zod") ||
            id.includes("react-hook-form") ||
            id.includes("@hookform") ||
            id.includes("date-fns")
          ) {
            return "vendor-utils";
          }
          if (
            id.includes("node_modules/react/") ||
            id.includes("node_modules\\react\\") ||
            id.includes("react-dom") ||
            id.includes("scheduler")
          ) {
            return "vendor-react";
          }
          return undefined;
        },
      },
    },
  },
});
