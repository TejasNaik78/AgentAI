import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|react-router-dom)/,
            },
            {
              name: "animation",
              test: /node_modules[\\/]framer-motion/,
            },
            {
              name: "icons",
              test: /node_modules[\\/]lucide-react/,
            },
          ],
        },
      },
    },

    chunkSizeWarningLimit: 1000,
  },
});