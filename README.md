<p align="center">
  <img src="https://wsrv.nl/?url=https%3A%2F%2Fsagnikbhattacharya.com%2Fsagnik-bhattacharya.png&amp;cx=292&amp;cy=64&amp;cw=456&amp;ch=456&amp;mask=circle&amp;output=png" alt="Sagnik Bhattacharya" width="180" height="180">
</p>

# Farm Advisor AI

Farm Advisor AI is a multilingual, AI-powered farming assistant built with Next.js, Genkit, and Gemini. It helps users explore crop recommendations, diagnose plant issues from photos, upload soil reports for richer guidance, and review location-based weather and market summaries from one interface.

## Live Demo

https://farmadvisorai.codingliquids.com

## Features

- AI crop recommendations based on location, soil type, and weather pattern inputs
- Plant pest and disease diagnosis from uploaded images
- Organic and inorganic remedy suggestions with related product links
- Complete agricultural recommendations from uploaded soil test reports
- Follow-up chat for recommendations and remedies
- Voice input plus text-to-speech playback for responses
- Location-aware autofill for place and weather pattern detection
- Multilingual UI with 18 supported locales

## SEO

- Dynamic per-language metadata (title, description, keywords, Open Graph, Twitter Cards)
- Correct OG locale codes for all 18 languages (e.g. `uk_UA`, `da_DK`, `sv_SE`)
- `hreflang` alternates and canonical URLs in both metadata and sitemap
- JSON-LD structured data: Organization, WebSite, WebApplication, and FAQPage schemas
- Robots meta directives with `max-image-preview`, `max-snippet`, and `max-video-preview`
- Web app manifest, viewport, theme-color, and Apple Web App meta tags
- Security headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
- `robots.txt` with per-crawler rules and sitemap reference

## Commercial Licensing

- This repository is distributed under a proprietary commercial license.
- Organizations that want to use, deploy, white-label, or build on the software must obtain a commercial license.
- Licensing details are defined in [`LICENSE`](./LICENSE).
- Commercial inquiries: https://sagnikbhattacharya.com/contact

## Supported Languages

English, Spanish, French, German, Italian, Polish, Portuguese, Ukrainian, Dutch, Danish, Swedish, Romanian, Bulgarian, Catalan, Finnish, Irish, Estonian, and Hungarian.

## Tech Stack

- Next.js 15 with the App Router
- React 18 and TypeScript
- Tailwind CSS and shadcn/ui
- Genkit with Google AI models
- Gemini 2.5 Flash and Gemini 2.0 Flash fallbacks for text/image workflows
- Gemini text-to-speech models for audio playback
- Firebase App Hosting and Firebase Analytics

## Getting Started

### Prerequisites

- Node.js
- npm
- A Google Gemini API key

### Installation

1. Install dependencies:

```bash
npm install
```

2. Create a local environment file named `.env.local` or `.env`:

```bash
GOOGLE_GENAI_API_KEY=your_api_key_here
GEMINI_API_KEY=your_api_key_here
```

3. Start the development server:

```bash
npm run dev
```

4. Open `http://localhost:3000` in your browser.

### Optional: Run Genkit Dev Tools

```bash
npm run genkit:dev
```

Use this when you want to inspect or debug the Genkit flows separately while developing.

## Available Scripts

- `npm run dev` starts the Next.js development server
- `npm run build` builds the production app
- `npm run start` runs the production build locally
- `npm run lint` runs the Next.js linter
- `npm run typecheck` runs TypeScript without emitting files
- `npm run genkit:dev` starts Genkit flow development mode
- `npm run genkit:watch` starts Genkit in watch mode

## Project Structure

```text
src/
  app/          Next.js app router entrypoints and page shell
  ai/           Genkit setup, model configuration, and AI flows
  components/   Feature components and UI building blocks
  context/      Shared React context providers
  hooks/        Client-side hooks
  lib/          Utilities, Firebase setup, i18n, and server actions
  locales/      Translation dictionaries
public/         Static assets
docs/           Project notes and blueprint material
```

## How It Works

- The UI is rendered with Next.js App Router and React components in `src/app` and `src/components`.
- Feature requests are routed through server actions in `src/lib/actions.ts`.
- Each AI capability is implemented as a Genkit flow inside `src/ai/flows`.
- Model selection is centralized in `src/ai/model.ts`.
- Language strings are stored in `src/locales` and wired through the i18n layer in `src/lib/i18n.ts`.

## Deployment

This project is configured for Firebase App Hosting via `apphosting.yaml`.

For hosted environments, the runtime expects these variables:

- `GOOGLE_GENAI_API_KEY`
- `GEMINI_API_KEY`

The current hosting config maps both variables from the same Firebase secret named `GEMINI_API_KEY`.

## Important Notes

- Weather, market, and location outputs are AI-generated responses, not guaranteed live feeds from dedicated weather or commodity APIs.
- Recommendations in this app should be treated as decision support, not as a substitute for local agronomy or plant pathology experts.
- Some regional heuristics, such as soil and weather categorization, may need tuning for the exact geography you want to support.
- This repository is not open source. It is governed by the proprietary commercial license in [`LICENSE`](./LICENSE).

## Author

Created by [Sagnik Bhattacharya](https://www.udemy.com/user/sagnik-bhattacharya-5/).

- Website: https://sagnikbhattacharya.com
- Coding Liquids: https://codingliquids.com
- LinkedIn: https://linkedin.com/in/sagnik-bhattacharya-916b9463/
- Udemy: https://www.udemy.com/user/sagnik-bhattacharya-5/
- YouTube: https://www.youtube.com/@sagnikteaches
