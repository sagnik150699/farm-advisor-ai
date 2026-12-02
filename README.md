<p align="center">
  <img src="https://raw.githubusercontent.com/sagnik150699/sagnik150699/main/assets/sagnik-bhattacharya.png" alt="Sagnik Bhattacharya" width="180" height="180">
</p>

Website: [sagnikbhattacharya.com](https://sagnikbhattacharya.com)

# Farm Advisor AI

Farm Advisor AI is a multilingual AI farming advisor for growers and the organizations that support them. It recommends crops, diagnoses plant problems from a photo, reads soil test reports, covers poly house (greenhouse) farming, and gives weather and market guidance, in 18 languages.

**Live:** [farmadvisorai.codingliquids.com](https://farmadvisorai.codingliquids.com)

## Features

- **Crop recommendations** from a farm's location, soil type and climate, with poly house advice where it fits.
- **Pest and disease diagnosis** from a plant photo, with organic and chemical remedies and products to buy.
- **Soil report analysis**: upload a soil test (photo or PDF) for a full plan, including a poly house option and a rotation plan.
- **Follow-up chat** on any recommendation, by typing or by voice.
- **Weather and market price guidance** for the farm's location (AI estimates, not live feeds).
- **Read-aloud** using the voices built into the browser.
- **18 languages**: English, Spanish, French, German, Italian, Polish, Portuguese, Ukrainian, Dutch, Danish, Swedish, Romanian, Bulgarian, Catalan, Finnish, Irish, Estonian and Hungarian.
- **Search for Agents**: AI agents can search the site's own text at `/agent-search?q=...`, and pages are served as Markdown to agents that ask for it.

## Tech stack

- **App:** React 19 with the Next.js App Router API, built by [vinext](https://vinext.dev) on Vite; Tailwind CSS, shadcn/ui and Framer Motion.
- **AI:** Anthropic Claude through the official SDK (Opus for photos and reports, Sonnet for advice and chat, Haiku for small lookups).
- **Hosting:** Cloudflare Workers.

## Run it locally

Needs Node.js 22 or later.

```bash
npm install
npm run dev        # http://localhost:9003
```

The AI features need private keys that are not part of this repository.

## Tests

```bash
npm test           # unit tests
npm run test:e2e   # end-to-end tests in a real browser; the AI is replaced by a local stand-in, so a run costs nothing
npm run typecheck
```

## Deploy

```bash
npm run deploy     # builds and deploys the Worker to Cloudflare
```

## License

This is proprietary software. The code is public so it can be read and evaluated, but it may not be copied, reused, modified or deployed without written permission. See [LICENSE](LICENSE).

White-label, reseller and single-organization licenses are available: see the [commercial licensing page](https://farmadvisorai.codingliquids.com/commercial-license) or [get in touch](https://sagnikbhattacharya.com/contact).

## Built by

**Sagnik Bhattacharya**: [sagnikbhattacharya.com](https://sagnikbhattacharya.com)

Courses, tutorials, consulting and contact are all on the website. Also on [LinkedIn](https://linkedin.com/in/sagnik-bhattacharya-916b9463/), [Udemy](https://www.udemy.com/user/sagnik-bhattacharya-5/) and [YouTube](https://www.youtube.com/@sagnikteaches).
