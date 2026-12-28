import { defineConfig } from "vite";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    headers: { "X-Fieldwork-Server": "development" },
    proxy: { "/api": "http://127.0.0.1:" + (process.env.PORT || 3001) },
  },
});
