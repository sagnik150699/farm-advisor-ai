# CLAUDE.md

Farm Advisor AI: an AI farm advisor (crop advice, plant disease from a photo, soil reports, poly house guidance, weather and price estimates, follow-up chat) in 18 European languages, with a commercial-licensing page. Next.js App Router API on Vite (vinext), Claude through the Anthropic SDK, one Cloudflare Worker.

The repo is **public** and the code is **proprietary** (`LICENSE`): never commit a secret, and keep the README, commit messages and this file free of secret names, limits and other detail about the defences.

Sister repo `Kisan-Salahkaar` is the same product with other branding and languages. A change to shared behaviour (AI layer, guards, location, cookie notice, agent search) goes in both; the guard files in `src/lib/` are kept identical. Each site stands alone: it names and links to no other site or brand of the owner.

## Commands

- `npm run dev` (port 9003), `npm run build`
- `npm run typecheck`, `npm test` (Vitest), `npm run test:e2e` (Playwright; a stand-in replaces Claude, so it costs nothing)
- On Windows, run Vitest and Playwright from `C:\...` (upper-case drive letter).

## Rules

- Every Claude call goes through `src/ai/claude.ts`. No other Anthropic client. The SDK never retries (`maxRetries: 0`): `run()` retries only answers that were not billed, and the budget hold covers every attempt one call can be billed for.
- A server action goes through `handleAction` in `src/lib/actions.ts`. A paid call (vision, advice) runs inside `paidCall(...)`; a lookup calls `spend(...)` inside `cachedShared(...)`. Never throw to the client.
- User text reaches a prompt only inside `tagged(...)` in the user turn. The prompt language is always `getAiLanguageInstruction(code)`.
- Uploads go to the model as media blocks, never as text.
- The visitor's address is `CF-Connecting-IP` only. Per-visitor limits are counted on `context.scope` (`src/lib/address.ts`: the /64 of an IPv6 address), never on the raw address.
- Don't ask the model for facts it must invent (URLs, images, live data). Weather and prices are labelled as estimates.
- Read-aloud is the browser's `speechSynthesis` only. Place suggestions come from the map service, not from AI.
- Output schemas use `zod/v4`; form and input schemas use `zod`. Keep `.describe()` strings short.
- Raise `CACHE_VERSION` in `src/lib/server-cache.ts` when a cached lookup changes shape. JSON-LD goes through `jsonLd()` in `src/lib/json-ld.ts`.
- Never feed the raw `form.watch('location')` to the weather or price cards: use the settled value, or typing costs one model call per keystroke.
- The soil and weather values in the lookup flows must match the selects in `src/components/crop-recommendation.tsx`.
- Page URLs are fixed: add routes, never move or rename one.
- Every locale file in `src/locales/` has the same keys. Headline copy lives in `home-headlines.ts`, licensing copy in `commercial-license-copy.ts`.
- The two root layouts (`src/app/(en)/layout.tsx`, `src/app/[lang]/layout.tsx`) use no `headers()`, `cookies()` or `searchParams`. Fonts are loaded once in `src/app/fonts.ts`.
- Keep pages compact: the tool first, small cookie notice, little empty space. The home page follows the sister site's arrangement.

## Where things are

Request path: component -> `src/lib/client-actions.ts` -> `src/lib/actions.ts` -> `src/ai/flows/*.ts` -> `src/ai/claude.ts`.

- Guards: `src/lib/guard-store.ts`, `human-pass.ts`, `address.ts`, `turnstile-client.ts`, `rate-limit.ts`
- Location: `src/lib/places.ts`, `src/hooks/use-auto-location.ts`, `src/components/location-input.tsx`
- Agent search and Markdown versions of pages: `src/lib/agent-search.ts`, `src/proxy.ts`, `src/app/agent-search/`
- Site text: `src/lib/site-reference.ts` (also `/llms-full.txt`), `faq-content.ts`, `privacy-content.ts`
- Home page: `src/app/HomeClient.tsx`; every page is wrapped by `src/components/site-shell.tsx`
- Config: `cloudflare.config.ts`, `vite.config.ts`, `next.config.ts` (headers, CSP)
- Tests: `src/**/__tests__/`, `e2e/` (stand-in Claude server in `e2e/mock-anthropic.mjs`)
