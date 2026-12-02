# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

Farm Advisor AI: an AI agricultural advisor for growers and the organizations that support them (crop recommendations, pest/disease diagnosis from photos, soil-report analysis, poly house guidance, weather and market guidance, follow-up chat), with a commercial-licensing page. The Next.js App Router API on Vite (vinext), Claude through the Anthropic SDK, deployed as one Cloudflare Worker. UI and AI responses are localized into 18 European languages.

This repo is **public** and the code is **proprietary** (see `LICENSE`). Never commit a secret; public identifiers (Turnstile site key, analytics id, D1 database id) are fine.

Sister repo: `Kisan-Salahkaar` is the same product under different branding and languages. A change to shared behaviour (AI layer, guards, Turnstile, cookie notice, agent search) usually belongs in both. The files in `src/lib/` for the guards are kept identical in both repos.

## Commands

- `npm run dev`: dev server in the Workers runtime (Vite, port 9003)
- `npm run build`: production build; pre-renders every page
- `npm run deploy`: build and deploy the Worker
- `npm run typecheck`: `cf workers types && tsc --noEmit`
- `npm test`: Vitest unit tests (`src/**/__tests__/`)
- `npm run test:e2e`: Playwright end-to-end tests (`e2e/`; site on port 9133, stand-in Claude API on 9134)
- `LIVE_AI=1 npx vitest run src/ai/__tests__/live.test.ts`: real Claude calls; costs 20 to 40 US cents per run

Local secrets go in `.dev.vars` (git-ignored); the ones the Worker needs are the `bindings.secret()` entries in `cloudflare.config.ts`. In production they are Worker secrets. Keep operational detail (limits, secret names, how the guards work) out of `README.md`: the owner wants the public README to say little about the defences. `.dev.vars.e2e` is tracked and holds only a dummy key for the end-to-end run.

On Windows, run Vitest and Playwright from a path with an upper-case drive letter (`C:\...`); with a lower-case one Vitest fails with "failed to find the runner".

## Architecture

Request path for every AI feature: client component -> wrapper in `src/lib/client-actions.ts` -> server action in `src/lib/actions.ts` -> flow in `src/ai/flows/*.ts` -> `src/ai/claude.ts` -> Claude.

- `src/ai/claude.ts`: the only door to Claude. `generateStructured` / `generateText` hold the worst-case cost against the monthly budget before a call and settle the real cost after. Three tiers: `vision` (claude-opus-5-5: photos, soil reports), `advice` (claude-sonnet-5-5: recommendations, chat), `lookup` (claude-haiku-5-5, thinking off: place, weather, prices, soil).
- `src/ai/pricing.ts`: price table the budget is computed from. Update it when Anthropic changes prices.
- `src/ai/flows/`: one file per flow. Each validates its input with zod, builds a system prompt plus tagged user data (`src/ai/prompt.ts`), and returns a typed result. Flow files are server-only and are never `'use server'` modules. The soil and weather enums in the lookup flows must match the selects in `src/components/crop-recommendation.tsx`.
- `src/lib/actions.ts`: the server actions. `handleAction` runs the gate (burst limit, human pass, daily quota) and converts every error into `{ success: false, error, code? }`. Never throw to the client.
- `src/lib/guard-store.ts`: D1-backed monthly budget, daily quotas, lookup cache and usage log. The database is shared with Kisan-Salahkaar, so the budget is one total. In production a missing or failing store refuses AI calls.
- `src/lib/human-pass.ts` + `src/lib/turnstile-client.ts`: Cloudflare Turnstile. One solved challenge becomes a short-lived signed cookie; every feature action requires it. Pages never require it, so crawlers read everything.
- `src/lib/server-cache.ts`: `cached` (in-memory) and `cachedShared` (memory, then D1) for the slow-changing lookups.
- `src/lib/site-reference.ts`: the long-form product reference. It is served as `/llms-full.txt`, as the homepage's Markdown twin and as passages for agent search, so edit it there once.
- `src/lib/privacy-content.ts`: text of `/privacy` and its Markdown twin.
- `src/lib/agent-search.ts`, `src/lib/markdown-response.ts`, `src/proxy.ts`: Search for Agents at `/.well-known/search`, Markdown twins (`/index.md`, `/commercial-license.md`, `/privacy.md`), and the `agent:*` head tags. `src/proxy.ts` also keeps the `/en` and `?lang=` redirects.
- `src/lib/consent.ts`, `src/components/cookie-consent.tsx`, `src/lib/analytics.ts`: cookie notice; Google Analytics loads only after Accept.
- `src/app/page.tsx` + `HomeClient.tsx`, `src/app/[lang]/`, `src/app/commercial-license/`, `src/app/privacy/`: pages. `src/components/site-shell.tsx` wraps every page (i18n provider, footer, toaster, cookie notice, analytics).
- `src/components/`: feature components, `motion/` (Framer Motion helpers), shadcn/ui primitives in `src/components/ui/`.
- Locales: `src/locales/*.json` (18 files, falling back to English), `home-headlines.ts` and `commercial-license-copy.ts`; helpers in `src/lib/i18n.ts`.
- `cloudflare.config.ts`: Worker name, custom domain, bindings, and the `e2e` mode. `vite.config.ts`: vinext + Cloudflare plugin. `next.config.ts`: security headers, CSP and the 7 MB server-action body limit.

## Rules that protect money and safety

- Every Claude call goes through `src/ai/claude.ts`. Do not create another Anthropic client.
- A new server action must go through `handleAction` and call `spend(admission, bucket)` before any model call.
- User text reaches a prompt only inside `tagged(...)` in the user turn, never in the system prompt. The `language` in a prompt is always `getAiLanguageInstruction(code)`, which only accepts known locale codes.
- Uploads go to the model as media blocks (`mediaBlock(dataUri)`), never as text. A PDF's size is measured with `countInputTokens` before it is sent.
- The visitor's address is `CF-Connecting-IP` only. Never read `X-Forwarded-For`.
- Don't ask the model for facts it must invent (URLs, images, live data). Buy links are built in code; product cards show a placeholder image; weather and prices are labelled as estimates.
- Read-aloud uses the browser's `speechSynthesis` only (`src/hooks/use-read-aloud.ts`, helpers in `src/lib/speech.ts`). There is no server text-to-speech.
- Keep zod `.describe()` strings short: they are sent with every request as part of the output schema.
- AI output schemas use `zod/v4` (the Anthropic SDK helper needs it); form and input schemas use `zod` (v3 API).

## Landing-page behavior

`HomeClient.tsx` owns the crop form. The location feeding `WeatherReport`/`MarketPrices` is debounced (`useSettledValue`, 800 ms): never pass the raw `form.watch('location')` to auto-fetching components, or typing fires one model call per keystroke. Leaving the location field guesses a soil type.

## Conventions

- Page URLs are fixed. Add routes freely; never move or rename an existing one.
- Language codes: components get `language` from `useI18n()`; convert to BCP-47 with `getHtmlLang()` for browser speech APIs.
- New UI copy goes in `src/locales/en.json`; other locales fall back to English until translated.
- Analytics events go through `trackAnalyticsEvent` (`src/lib/analytics.ts`); it does nothing unless the visitor accepted analytics.
- Unit tests mock the flow modules and import `actions.ts` after `vi.resetModules()`, so module-level caches reset per test. `cloudflare:workers` and `server-only` are stubbed in `vitest.config.ts`.
- End-to-end tests run the site in `e2e` mode: `e2e/mock-anthropic.mjs` stands in for the Claude API and the bot check is off. They never spend money.
