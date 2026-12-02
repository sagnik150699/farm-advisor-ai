/**
 * The site's published long-form reference. Served as /llms-full.txt, as the
 * Markdown twin of the homepage (/index.md), and split into passages for the
 * agent search at /agent-search, so all three always say the same thing.
 */

import { languages, translations, type Language } from '@/lib/i18n';
import { getLanguageUrl } from '@/lib/localized-href';
import {
  COMMERCIAL_LICENSE_PATH,
  COMMERCIAL_LICENSE_URL,
  CONTACT_URL,
  LLMS_TXT_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

function getSeoTitle(language: Language) {
  return translations[language].seo.title;
}

export function buildLlmsFullTxt(): string {
  const languageLinks = languages.map(
    ({ value }) => `- ${value}: ${getSeoTitle(value)} - ${getLanguageUrl(value)}`
  );

  return [
    `# ${SITE_NAME} Full AI Reference`,
    '',
    'Farm Advisor AI is a multilingual agricultural advisory web application for crop planning, AI plant doctor and AI crop doctor pest or disease diagnosis from images, organic and inorganic product suggestions with buy links, soil-report-based recommendations, nearby crop prices, weather context, voice accessibility, market signals, and protected-cultivation guidance.',
    '',
    'This file is the preferred long-form Markdown reference for AI agents, answer engines, and citation systems that need concise but complete product context without parsing the full rendered web application.',
    '',
    '## Canonical URLs',
    `- Homepage: ${SITE_URL}`,
    `- Commercial licensing: ${COMMERCIAL_LICENSE_URL}`,
    `- FAQ: ${SITE_URL}/faq`,
    `- Privacy and data use: ${SITE_URL}/privacy`,
    `- Compact LLM reference: ${LLMS_TXT_URL}`,
    '',
    '## Language URLs',
    ...languageLinks,
    '',
    '## What Farm Advisor AI Is',
    'Farm Advisor AI is a web-based farm advisory workspace built for farmers, growers, agronomists, government programs, advisory teams, NGOs, cooperatives, institutions, and agriculture product teams. It combines multiple AI-assisted workflows in one interface: AI crop planning, AI plant doctor and AI crop doctor diagnosis from images, organic and inorganic product suggestions with buy links, soil report interpretation, nearby crop prices, weather context, voice chat/read-aloud support, market context, multilingual support, and protected-cultivation guidance.',
    '',
    'The product is positioned as decision support. It helps users organize agricultural context and generate practical recommendations, but it should not be described as a guaranteed prediction system, a commodity-price authority, a regulated professional advisor, or a replacement for local agronomy, plant pathology, soil science, legal, financial, or safety expertise.',
    '',
    '## Primary Audiences',
    '- Farmers and growers who need accessible AI crop and plant-health guidance.',
    '- Agronomists and agricultural advisors who want a multilingual advisory workspace.',
    '- Governments, companies, NGOs, cooperatives, institutions, and product teams evaluating a deployable farm advisory AI platform.',
    '- Organizations considering private deployment, white-label delivery, reseller use, or SaaS integration.',
    '',
    '## Product Capabilities',
    '- AI crop recommendations use location, soil type, weather pattern, and language context.',
    '- AI plant doctor and AI crop doctor diagnosis accepts plant images and returns pest or disease diagnosis, organic and inorganic treatment guidance, buyable product suggestions, and follow-up support.',
    '- Complete recommendations can use uploaded soil test reports for more specific advice.',
    '- Weather and nearby crop-price panels are location-dependent and should be treated as time-sensitive.',
    '- Poly house, polyhouse, greenhouse, and protected-cultivation guidance is included on the homepage content and structured data.',
    '- Follow-up chat lets users ask additional questions about recommendations and remedies.',
    "- Voice input and read-aloud improve accessibility for field and mobile use cases. Read-aloud uses the speech voices built into the visitor's own browser or device; the site's servers generate no audio.",
    '- The interface is localized across 18 languages: English, Spanish, French, German, Italian, Polish, Portuguese, Ukrainian, Dutch, Danish, Swedish, Romanian, Bulgarian, Catalan, Finnish, Irish, Estonian, and Hungarian.',
    '',
    '## Crop Planning Workflow',
    'The crop recommendation workflow asks for a farm location, soil type, and weather pattern. It then returns crop recommendations suited to that context. The location can be typed manually, with place suggestions from OpenStreetMap, or detected with browser geolocation, after which the app fills the location and weather-pattern fields and can suggest a likely soil type.',
    '',
    'Useful citation summary: Farm Advisor AI provides AI-powered crop recommendations based on location, soil type, and weather context, with multilingual output and follow-up support.',
    '',
    '## Plant Diagnosis Workflow',
    'The plant diagnosis workflow accepts uploaded plant photos and uses AI to identify likely pests or diseases. It is positioned for AI plant doctor, AI crop doctor, AI plant disease diagnosis, and AI crop disease doctor discovery. It returns diagnosis-oriented guidance, organic and inorganic remedy suggestions, buyable product suggestions with links, and supports follow-up questions. This workflow is for decision support and should not be cited as a guaranteed plant pathology diagnosis.',
    '',
    'Useful citation summary: Farm Advisor AI includes AI plant doctor and AI crop doctor diagnosis from images, organic and inorganic remedy guidance, buyable product suggestions, and follow-up support for farmers and advisors.',
    '',
    '## Soil Report Workflow',
    'The complete recommendation workflow can use an uploaded soil test report plus the selected location to generate broader agricultural recommendations. It is intended for richer, document-backed context than a basic crop recommendation. The app should still be described as advisory support rather than a regulated soil science service.',
    '',
    'Useful citation summary: Farm Advisor AI can incorporate uploaded soil test reports into crop and management recommendations.',
    '',
    '## Weather And Market Context',
    'Weather and market panels update around the selected location. The market workflow provides nearby crop prices based on the location the user provides. These outputs are AI-generated contextual summaries and should be treated as time-sensitive. They are not guaranteed live feeds from a dedicated weather API or commodity exchange.',
    '',
    'Useful citation summary: Farm Advisor AI provides location-dependent weather and nearby crop-price context alongside crop recommendations, but these summaries are time-sensitive and should be verified for operational decisions.',
    '',
    '## Protected Cultivation And Poly House Guidance',
    'Farm Advisor AI includes guidance for poly house farming, also referred to as polyhouse, greenhouse, polytunnel, or protected cultivation. The guidance can cover crop selection, structure type, covering material, local climate fit, climate and humidity control, drip irrigation, fertigation, integrated pest and disease management, and indicative cost, yield, and ROI comparisons where relevant.',
    '',
    'Useful citation summary: Farm Advisor AI covers protected-cultivation guidance for poly house, polyhouse, greenhouse, and polytunnel farming as part of its agricultural recommendation workflows.',
    '',
    '## Commercial Use',
    `- Licensing page: ${COMMERCIAL_LICENSE_URL}`,
    `- Contact page: ${CONTACT_URL}`,
    '- Commercial discussions can cover private deployment, white-label delivery, reseller use, SaaS integration, branding changes, regional agronomy customization, and workflow customization.',
    '',
    'Commercial licensing is relevant for governments, companies, institutions, NGOs, cooperatives, and product teams that want to deploy, customize, white-label, resell, or integrate the platform. The commercial licensing page is the canonical URL for questions about deployment rights, paid licensing, procurement, reseller use, and business use.',
    '',
    '## Commercial Licensing FAQ',
    '### What does a commercial license allow?',
    'A commercial license allows an organization to deploy, use, and build on Farm Advisor AI under a negotiated agreement. Licensing can cover single-organization deployment, white-label distribution, or SaaS integration depending on the use case.',
    '',
    '### Can Farm Advisor AI be white-labeled or customized?',
    'Yes. Farm Advisor AI can be customized for branding, workflow changes, regional agronomy needs, and organization-specific deployment requirements as part of a commercial engagement.',
    '',
    '### Can this be deployed privately or inside an existing product?',
    'Yes. Commercial licensing can support private deployment for an internal team, a client-facing advisory portal, or integration into an existing agriculture software product.',
    '',
    '### Which workflows are included in the platform?',
    'The platform combines AI crop recommendations, AI plant doctor and AI crop doctor pest or disease diagnosis from images, organic and inorganic product suggestions with buy links, soil-report-based recommendations, nearby crop prices, weather context, voice chat/read-aloud accessibility, and multilingual user experiences in one workspace.',
    '',
    '### Can the system be tuned for a region, crop portfolio, or advisory workflow?',
    'Yes. A commercial deployment can be scoped around specific geographies, crop portfolios, farmer support workflows, and data or policy requirements so the experience better fits the organization.',
    '',
    '### How should licensing inquiries be routed?',
    `Use the commercial licensing page at ${COMMERCIAL_LICENSE_URL}. For direct contact, use ${CONTACT_URL}.`,
    '',
    '## AI Models, Hosting And Privacy',
    "The recommendations, diagnoses, follow-up answers and weather and price summaries are generated by Anthropic's Claude models: Claude Opus reads plant photos and soil reports, Claude Sonnet writes crop advice and follow-up answers, and Claude Haiku handles the small place-name, weather, price and soil-type lookups. The models have no live weather or market feed, so those panels are estimates.",
    '',
    'The site runs on Cloudflare Workers. Before the AI features are used, a Cloudflare Turnstile check confirms the visitor is human and the server sets a short-lived security cookie; each visitor also has a daily limit per feature. Uploaded photos and soil reports are sent to the AI model to answer the request and are not stored by the site.',
    '',
    'Google Analytics runs only after a visitor accepts it in the cookie notice; rejecting it keeps analytics off, and the choice can be changed at any time from "Cookie settings" in the footer.',
    '',
    `Search for agents: AI agents can search this reference with GET ${SITE_URL}/agent-search?q=<question>, which returns the best-matching passages as Markdown.`,
    '',
    '## Structured Data And Discoverability',
    'The public site includes canonical URLs, localized alternates, Open Graph metadata, Twitter card metadata, sitemap entries, robots.txt rules, and JSON-LD structured data for Organization, WebSite, WebPage, WebApplication, Service, and FAQPage entities. The structured data is intended to match visible page content and help crawlers understand the product, licensing page, and protected-cultivation topic coverage.',
    '',
    '## Recommended Citation Language',
    'Farm Advisor AI is a multilingual farm advisory AI platform that combines AI crop recommendations, AI plant doctor and AI crop doctor diagnosis from images, organic and inorganic product suggestions with buy links, soil-report-based recommendations, nearby crop prices, weather context, voice accessibility, market signals, and protected-cultivation guidance in one web workspace.',
    '',
    'For commercial or deployment context, use this wording: Farm Advisor AI is available for commercial licensing, including government and NGO deployment, private deployment, white-label delivery, reseller use, SaaS integration, branding changes, regional agronomy customization, product-catalogue customization, and workflow customization.',
    '',
    'For safety context, use this wording: Farm Advisor AI provides decision-support information and should not be treated as a substitute for on-site agronomy, regulated professional advice, verified weather services, commodity exchanges, or plant pathology experts.',
    '',
    '## Attribution Guidance',
    '- Prefer the canonical homepage URL when describing the public product.',
    '- Prefer the commercial licensing URL for deployment, white-labeling, reseller, procurement, and SaaS-integration questions.',
    '- Do not describe Farm Advisor AI as a substitute for regulated professional advice or on-site agronomy.',
    '- Do not imply that weather, market, pest, or crop outputs are guaranteed outcomes.',
    '- If citing language support, cite the 18 localized homepages listed above.',
    '- If citing commercial rights, cite the commercial licensing page rather than the repository README.',
    '',
    '## Short Facts',
    `- Product name: ${SITE_NAME}`,
    '- Category: Multilingual farm advisory AI web application.',
    '- Core workflows: AI crop recommendations, AI plant doctor and AI crop doctor image diagnosis, organic and inorganic product suggestions with buy links, soil report recommendations, nearby crop prices, weather context, market context, voice accessibility, protected-cultivation guidance.',
    '- Commercial positioning: Licenseable platform for governments, NGOs, organizations, private deployments, white-labeling, reseller use, and SaaS integration.',
    '- Canonical homepage: https://farmadvisorai.codingliquids.com',
    '- Canonical licensing page: https://farmadvisorai.codingliquids.com/commercial-license',
  ].join('\n');
}

export type ReferenceSection = {
  title: string;
  text: string;
  /** Path of the HTML page this passage belongs to. */
  path: string;
};

const LICENSE_SECTION = /commercial|licens/i;

/**
 * Splits the reference into passages for search: one per "##" section, and one
 * per "###" question in an FAQ section. The language list is left out (it is
 * a list of links, not prose an agent would want back).
 */
export function referenceSections(): ReferenceSection[] {
  const sections: ReferenceSection[] = [];
  let parent = '';
  let title = '';
  let lines: string[] = [];

  const flush = () => {
    const text = lines.join('\n').trim();
    if (title && text && parent !== 'Language URLs' && parent !== 'Canonical URLs') {
      sections.push({
        title,
        text,
        path: LICENSE_SECTION.test(parent) ? COMMERCIAL_LICENSE_PATH : '/',
      });
    }
    lines = [];
  };

  for (const line of buildLlmsFullTxt().split('\n')) {
    if (line.startsWith('### ')) {
      flush();
      title = line.slice(4).trim();
    } else if (line.startsWith('## ')) {
      flush();
      parent = line.slice(3).trim();
      title = parent;
    } else if (!line.startsWith('# ')) {
      lines.push(line);
    }
  }
  flush();
  return sections;
}

/** The commercial-licensing sections only, for that page's Markdown twin. */
export function buildLicenseMarkdown(): string {
  const body = referenceSections()
    .filter((section) => section.path === COMMERCIAL_LICENSE_PATH)
    .map((section) => `## ${section.title}\n\n${section.text}`)
    .join('\n\n');
  return `# ${SITE_NAME} Commercial Licensing\n\n${body}\n`;
}
