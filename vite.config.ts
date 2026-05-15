import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      // Local development: route /api/send-message to local Laravel backend
      "/api/send-message": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
      },
      // Production endpoints: route other /api calls to production server
      "/api": {
        target: "https://cscorp.bgeodev.cloud",
        changeOrigin: true,
        secure: true,
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
