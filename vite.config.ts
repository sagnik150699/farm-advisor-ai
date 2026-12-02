import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";
import { staticAssetsAdapter } from "@vinext/cloudflare/cache/static-assets-adapter";

export default defineConfig(({ mode }) => ({
  plugins: [
    vinext({
      // Every page is rendered once at build time and served as a static
      // file: fast, free to serve, and plain HTML for crawlers.
      cache: { cdn: staticAssetsAdapter() },
      prerender: { routes: "*" },
    }),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
      // End-to-end runs start from an empty local database every time.
      ...(mode === "e2e" ? { persistState: false } : {}),
    }),
  ],
}));
