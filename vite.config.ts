import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function sandboxPreviewRuntimeCors() {
  return {
    name: "sandbox-preview-runtime-cors",
    apply: "serve" as const,
    configureServer(server: import("vite").ViteDevServer) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?", 1)[0] ?? "";
        const previewDependency = /^\/node_modules\/\.vite\/deps\/(?:react(?:_jsx-runtime|-dom(?:_client)?)?|rolldown-runtime-[A-Za-z0-9_-]+)\.js$/.test(path);
        if (request.headers.origin === "null" && previewDependency) {
          response.setHeader("Access-Control-Allow-Origin", "null");
          response.setHeader("Vary", "Origin");
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sandboxPreviewRuntimeCors()],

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
