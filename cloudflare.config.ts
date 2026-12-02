import { bindings, defineConfig, defineWorker } from "cf/config";

/**
 * Deployment source of truth for the Cloudflare Worker that serves the site.
 *
 * Secrets (bindings.secret()) hold no value here: they live in the Worker's
 * secret store in production and in the git-ignored .dev.vars file locally.
 *
 * Modes: "production" (vite build / deploy), "development" (vite dev) and
 * "e2e" (the Playwright run: a local stand-in for the Claude API, no real
 * key and no bot check).
 */

const HOSTNAME = "farmadvisorai.codingliquids.com";

export default defineConfig(({ mode }) => {
  const isE2e = mode === "e2e";
  const isLocal = isE2e || mode === "development";

  return {
    worker: defineWorker({
      name: "farm-advisor-ai",
      entrypoint: "vinext/server/fetch-handler",
      compatibilityDate: "2026-12-02",
      // The site is served at its own address only: no workers.dev copy and no
      // per-version preview URLs, so there is one public URL to secure and index.
      domains: [HOSTNAME],
      workersDev: false,
      previewUrls: false,
      assets: {
        htmlHandling: "none",
        notFoundHandling: "none",
        runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
      },
      observability: {
        enabled: true,
      },
      env: {
        ASSETS: bindings.assets(),
        // Shared with the sister site (kisan-salahkaar) so the monthly AI
        // budget is one total across both. See src/lib/guard-store.ts.
        DB: bindings.d1({ id: "353de871-55cf-4569-aec7-6e9078f1e762" }),
        ...(isE2e
          ? {
              ANTHROPIC_API_KEY: bindings.text("e2e-not-a-real-key"),
              ANTHROPIC_BASE_URL: bindings.text("http://127.0.0.1:9134"),
              // The whole suite runs from one address, far faster than a person.
              BURST_LIMIT_PER_MINUTE: bindings.text("5000"),
            }
          : {
              ANTHROPIC_API_KEY: bindings.secret(),
              TURNSTILE_SECRET_KEY: bindings.secret(),
              HUMAN_PASS_SECRET: bindings.secret(),
            }),
        // Hostnames a Turnstile token may come from. Production never accepts localhost.
        TURNSTILE_HOSTNAMES: bindings.text(isLocal ? "localhost,127.0.0.1" : HOSTNAME),
        // In-app monthly cap in USD for both sites together (hard ceiling in code: 50).
        AI_MONTHLY_BUDGET_USD: bindings.text(isE2e ? "2" : "45"),
      },
    }),
  };
});
