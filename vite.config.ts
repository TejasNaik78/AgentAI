import { defineConfig, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

function sandboxPreviewRuntimeCors() {
  return {
    name: "sandbox-preview-runtime-cors",
    apply: "serve" as const,
    configureServer(server: import("vite").ViteDevServer) {
      server.middlewares.use((request, response, next) => {
        const path = request.url?.split("?", 1)[0] ?? "";
        const previewDependency = /^\/node_modules\/\.vite\/deps\/[A-Za-z0-9_-]+\.js$/.test(path);
        if (request.headers.origin === "null" && previewDependency) {
          response.setHeader("Access-Control-Allow-Origin", "null");
          response.setHeader("Vary", "Origin");
        }
        next();
      });
    },
  };
}

function previewBackendProxy(port: 8080 | 8081): ProxyOptions {
  const prefix = `/__solaraith_preview_api/${port}`;
  return {
    target: `http://127.0.0.1:${port}`,
    changeOrigin: true,
    rewrite: path => path.startsWith(prefix) ? path.slice(prefix.length) || "/" : path,
    configure(proxy) {
      proxy.on("proxyReq", (proxyRequest, request) => {
        if (request.headers.origin === "null") {
          proxyRequest.setHeader("Origin", "http://localhost:5173");
        }
      });
      proxy.on("proxyRes", (proxyResponse, request) => {
        if (request.headers.origin === "null") {
          proxyResponse.headers["access-control-allow-origin"] = "null";
          proxyResponse.headers["access-control-allow-credentials"] = "true";
          proxyResponse.headers.vary = "Origin";
        }
      });
    },
  };
}

function applicationApiProxy(): ProxyOptions {
  return {
    target: "http://127.0.0.1:8081",
    changeOrigin: true,
    configure(proxy) {
      // The browser talks to Vite same-origin; do not forward its localhost
      // port as a cross-origin request to Spring's CORS filter.
      proxy.on("proxyReq", proxyRequest => proxyRequest.removeHeader("origin"));
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), sandboxPreviewRuntimeCors()],

  server: {
    proxy: {
      "/api": applicationApiProxy(),
      "/__solaraith_preview_api/8080": previewBackendProxy(8080),
      "/__solaraith_preview_api/8081": previewBackendProxy(8081),
    },
  },
  preview: {
    proxy: {
      "/api": applicationApiProxy(),
      "/__solaraith_preview_api/8080": previewBackendProxy(8080),
      "/__solaraith_preview_api/8081": previewBackendProxy(8081),
    },
  },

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
