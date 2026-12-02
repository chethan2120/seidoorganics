import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = process.env.VITE_BASE || "/";

function prefixPublicPaths() {
  const normalized = base.endsWith("/") ? base : `${base}/`;
  return {
    name: "prefix-public-paths",
    enforce: "pre",
    transform(code, id) {
      if (normalized === "/" || id.includes("node_modules")) return null;
      if (!/\.(jsx|js)$/.test(id)) return null;
      const next = code.replace(/(["'`])\/(images\/|brand\/|botanical\/|favicon\.png)/g, `$1${normalized}$2`);
      return next === code ? null : { code: next, map: null };
    },
  };
}

export default defineConfig({
  base,
  plugins: [prefixPublicPaths(), react()],
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": "http://127.0.0.1:8787",
      "/uploads": "http://127.0.0.1:8787",
    },
  },
});
