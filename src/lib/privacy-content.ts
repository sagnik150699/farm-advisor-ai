import { SITE_NAME } from '@/lib/site';

/**
 * The privacy page's text. One source for the HTML page (/privacy), its
 * Markdown twin (/privacy.md) and the agent search index.
 */

export const PRIVACY_PATH = '/privacy';
export const PRIVACY_LAST_UPDATED = 'December 2, 2026';

export type PrivacySection = { title: string; paragraphs: string[] };

export const privacyPage = {
  title: `${SITE_NAME} Privacy and Data Use`,
  description:
    'Plain-language summary of the data the app handles, the services involved, and what users should understand before submitting farm information or files.',
  intro: [
    'This is a product-oriented privacy summary written for readability. It is not legal advice and should be updated if the underlying data flows change.',
    'The goal is to help users understand what kinds of information may move through the product when they use its AI-assisted features.',
  ],
  sections: [
    {
      title: 'Information users may submit',
      paragraphs: [
        'Users may submit farm location details, soil type and weather pattern context, plant images, soil test reports and follow-up questions. Those inputs are used to generate responses inside the product.',
      ],
    },
    {
      title: 'Processing providers',
      paragraphs: [
        "The app uses Anthropic's Claude models to generate recommendations and explanatory text. If a user uploads a plant image or soil report, that file is sent to Anthropic to generate the answer the app returns. The app itself keeps no copy of uploaded photos or reports.",
        'The site runs on Cloudflare Workers. To limit abuse and cost, the app stores a daily usage counter against a salted hash of the visitor network address (not the address itself; for an IPv6 address, of its network prefix). Counters older than two days are deleted when the service is next used. The generated weather, price, soil, and place answers are cached by location name for at most seven days. A log of each AI call (feature, model, size and cost, with nothing that identifies a visitor or their text) is kept for up to 120 days.',
      ],
    },
    {
      title: 'Analytics and measurement',
      paragraphs: [
        'Google Analytics loads only after a visitor accepts it in the cookie notice. A visitor who rejects it is not tracked, and the choice can be changed at any time through Cookie settings in the footer; rejecting later switches analytics off and removes its cookies for this site. When accepted, the site records events such as feature usage, language changes, uploads, and similar product telemetry.',
      ],
    },
    {
      title: 'Bot check and security cookie',
      paragraphs: [
        'Before an AI feature is used, Cloudflare Turnstile checks that the request comes from a real person. When the check passes, the site sets a short-lived security cookie that records the pass. It holds no personal details and is not used for advertising. Reading the pages never triggers this check.',
      ],
    },
    {
      title: 'Read-aloud and voice input',
      paragraphs: [
        "Read-aloud uses the speech voices provided by the user's browser or device. The site does not send the text to a speech service of its own. Voice input for follow-up questions uses the browser's own speech recognition, with microphone permission.",
      ],
    },
    {
      title: 'Location-related services',
      paragraphs: [
        "Place suggestions under the location field come from OpenStreetMap Nominatim, which receives the text typed there.",
        "The location, soil type and weather pattern entered in the crop form are saved in the visitor's own browser, so the form is filled in on the next visit. They are not stored on the site's servers, and clearing the browser's site data removes them.",
        "If the user chooses device location, the browser geolocation API reads the device position with permission; on a later first visit it is read again only if that permission is still granted. The position is rounded to about one kilometre in the browser before it is sent anywhere: to OpenStreetMap Nominatim to name the place, and to Anthropic's Claude to pick the climate type. The exact position is never sent to this site or to those services. The site caches the climate answer for up to a week under the rounded coordinates and the place name, and keeps nothing else.",
      ],
    },
    {
      title: 'Operational advice',
      paragraphs: [
        'Users should avoid uploading private documents or sensitive information that is not necessary for receiving agricultural guidance.',
        'If the product owner changes providers, storage practices, or retention practices, this page should be updated alongside the codebase.',
      ],
    },
  ] satisfies PrivacySection[],
};

export function buildPrivacyMarkdown(): string {
  return [
    `# ${privacyPage.title}`,
    '',
    `Last updated: ${PRIVACY_LAST_UPDATED}`,
    '',
    ...privacyPage.intro.flatMap((paragraph) => [paragraph, '']),
    ...privacyPage.sections.flatMap((section) => [
      `## ${section.title}`,
      '',
      ...section.paragraphs.flatMap((paragraph) => [paragraph, '']),
    ]),
  ].join('\n');
}
