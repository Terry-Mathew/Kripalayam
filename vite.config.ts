import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";

// Plugin order follows the TanStack Start Cloudflare setup: Tailwind and tsconfig paths first,
// then tanstackStart (which generates the route tree), then nitro for the production build only,
// then React.
export default defineConfig(({ command }) => ({
  plugins: [
    tailwindcss(),
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Server entry: src/server.ts wraps SSR errors so no raw exception reaches a response or log.
      server: { entry: "server" },
      // Fail the build if client code imports a server-only module.
      importProtection: {
        behavior: "error",
        client: { files: ["**/server/**"], specifiers: ["server-only"] },
      },
    }),
    // Production build targets a Cloudflare Worker. nodeCompat provides process.env to server code,
    // which reads the API keys. Dev runs through the TanStack dev server and skips nitro.
    ...(command === "build"
      ? [
          nitro({
            preset: "cloudflare-module",
            cloudflare: {
              nodeCompat: true,
              deployConfig: true,
              wrangler: {
                name: process.env["CLOUDFLARE_WORKER_NAME"] ?? "kripalayam-staging",
                // Per visitor, per Cloudflare location. Names must match src/lib/rate-limit.server.ts.
                // Unique account-scoped numeric namespace IDs (D-2).
                ratelimits: [
                  {
                    name: "PRAYER_RATE_LIMIT",
                    namespace_id: "841201",
                    simple: { limit: 5, period: 60 },
                  },
                  {
                    name: "SPEECH_RATE_LIMIT",
                    namespace_id: "841202",
                    simple: { limit: 20, period: 60 },
                  },
                ],
              },
            },
          }),
        ]
      : []),
    viteReact(),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    // One copy of React and TanStack Query, even when a dependency bundles its own.
    dedupe: [
      "react",
      "react-dom",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
      "@tanstack/react-query",
      "@tanstack/query-core",
    ],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-dom/client",
      "react/jsx-runtime",
      "react/jsx-dev-runtime",
    ],
  },
  server: {
    host: "::",
    port: 8080,
  },
}));
