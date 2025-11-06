import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  base: '/GOD-MVP1/',
  plugins: [react()],
  server: { port: 5173 },
});

