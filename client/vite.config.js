import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Allow JSX inside .js files (this project uses .js for components/pages).
  esbuild: {
    loader: "jsx",
    // Support both Windows "\" and Unix "/" paths
    include: /src[\\/].*\.[jt]sx?$/,
  },
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:5200",
        changeOrigin: true,
      },
    },
  },
});
