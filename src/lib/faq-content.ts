import { SITE_NAME } from '@/lib/site';

/**
 * The FAQ page's text. One source for the HTML page (/faq), its FAQPage
 * structured data, its Markdown twin (/faq.md) and the agent search index.
 */

export const FAQ_PATH = '/faq';
export const FAQ_LAST_UPDATED = 'December 2, 2026';

export type FaqItem = { question: string; answer: string };

export const faqPage = {
  title: `${SITE_NAME} FAQ`,
  description: `Answers about ${SITE_NAME}: choosing crops, diagnosing plant disease from a photo, reading soil reports, languages, voice, data use and cost.`,
  intro:
    'Short answers for growers and for the organizations that support them. Everything the advisor returns is AI-generated guidance: check it against local conditions before acting on it.',
  items: [
    {
      question: `What is ${SITE_NAME}?`,
      answer: `${SITE_NAME} is a multilingual AI farming advisor that runs in the browser. It suggests crops for a farm's location, soil and climate, diagnoses plant pests and diseases from a photo, reads soil test reports, gives weather and market price guidance, and answers follow-up questions, in 18 languages.`,
    },
    {
      question: 'Which crop should I grow on my land?',
      answer:
        'Enter your location, soil type and weather pattern. The advisor suggests three crops that may suit them and explains why, with a note on poly house or greenhouse growing where it fits. It is AI-generated guidance, not a lab result or a guarantee, so check the suggestions against your water supply, your market and local advice before planting.',
    },
    {
      question: 'Can I find a plant disease from a photo?',
      answer:
        'Yes. Upload a clear, close photo of the affected leaf or plant. The advisor names the likely pest or disease and gives organic and chemical remedies, with links to search for the products. It can be wrong, so confirm with a local agronomist or plant health service before treating a whole field.',
    },
    {
      question: 'How do I read my soil test report?',
      answer:
        'Upload a photo or a PDF of the report and set your location. The advisor reads the figures and returns suggested crops, fertiliser advice, farming practices, a poly house option and a crop rotation plan. It does not replace a soil laboratory or an agronomist.',
    },
    {
      question: 'Which languages does it work in?',
      answer:
        'Eighteen: English, Spanish, French, German, Italian, Polish, Portuguese, Ukrainian, Dutch, Danish, Swedish, Romanian, Bulgarian, Catalan, Finnish, Irish, Estonian and Hungarian. The interface and the AI answers both use the language you choose.',
    },
    {
      question: 'Can I ask questions by voice and have answers read aloud?',
      answer:
        'Yes. Follow-up questions can be typed or dictated, and answers can be read aloud. Both use the speech features of your own browser or device, so the languages and voices available depend on that device.',
    },
    {
      question: 'Does it cover greenhouse, polytunnel and poly house growing?',
      answer:
        'Yes. Protected cultivation (greenhouses, polytunnels, poly houses and shade nets) is covered alongside open-field farming: crop suggestions, pest and disease guidance and soil-report plans all include it where it is relevant.',
    },
    {
      question: 'Are the weather and market prices live data?',
      answer:
        'No. They are AI estimates for the location you enter, marked as estimates on the page. Check an official weather service and your local market or exchange before making a decision that depends on them.',
    },
    {
      question: `Is ${SITE_NAME} free to use?`,
      answer:
        'The public app is free to use, with fair-use limits per visitor. Organizations that want their own deployment, their own brand or an integration can license it: see the commercial licensing page.',
    },
    {
      question: 'What happens to the information I enter?',
      answer:
        "The farm details, questions, photos and reports you submit are sent to Anthropic's Claude to produce the answer. Place suggestions and place names come from OpenStreetMap, and a detected position is rounded to about one kilometre before it is sent anywhere. Analytics run only if you accept them in the cookie notice. The privacy page has the full list.",
    },
    {
      question: 'Can an organization license or white-label it?',
      answer: `Yes. Governments, NGOs, cooperatives, agri-input companies and agri-platform teams can license ${SITE_NAME} for private deployment, white-label delivery, reseller use or integration into an existing product. The commercial licensing page explains the options.`,
    },
  ] satisfies FaqItem[],
};

export function buildFaqMarkdown(): string {
  return [
    `# ${faqPage.title}`,
    '',
    `Last updated: ${FAQ_LAST_UPDATED}`,
    '',
    faqPage.intro,
    '',
    ...faqPage.items.flatMap((item) => [`## ${item.question}`, '', item.answer, '']),
  ].join('\n');
}
