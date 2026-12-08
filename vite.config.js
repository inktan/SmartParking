import { defineConfig } from "vite";

export default defineConfig({
  publicDir: "public",
  build: {
    outDir: "dist",
    sourcemap: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) =>
          id.includes("/node_modules/jsts/") ? "cad-geometry" : undefined,
      },
    },
  },
  server: {
    host: "127.0.0.1",
    port: 5188,
    strictPort: true,
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/data/**",
        "**/logs/**",
        "**/server/**",
      ],
    },
  },
});
