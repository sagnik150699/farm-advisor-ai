/**
 * @fileOverview Diagnoses a plant pest or disease from a photo and suggests remedies.
 *
 * - identifyPestOrDisease - Runs the diagnosis.
 * - IdentifyPestOrDiseaseInput - The input type.
 * - IdentifyPestOrDiseaseOutput - The return type.
 */

import 'server-only';

import { z } from 'zod';
import * as zv4 from 'zod/v4';

import { generateStructured, mediaBlock } from '@/ai/claude';
import { advisorSystem } from '@/ai/prompt';

/** About 5 MB of image once decoded, the largest single image the model accepts. */
const MAX_PHOTO_DATA_URI_LENGTH = 6_900_000;

const IdentifyPestOrDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .regex(
      /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/,
      'Must be a base64-encoded PNG, JPEG, WebP or GIF data URI.'
    )
    .max(MAX_PHOTO_DATA_URI_LENGTH),
  language: z.string().min(1).max(400),
});
export type IdentifyPestOrDiseaseInput = z.infer<typeof IdentifyPestOrDiseaseInputSchema>;

const ProductSuggestionSchema = zv4.object({
  name: zv4.string().describe('Product name.'),
  dataAiHint: zv4.string().describe('One or two keywords for the product, e.g. "neem oil".'),
});

// Model-facing schema: the model only names the product. The buy link is never
// model-written (models invent URLs); it is built in code from the product name.
// No product image URL is asked for either, for the same reason: the product
// card shows its placeholder image.
const ModelOutputSchema = zv4.object({
  diagnosis: zv4
    .string()
    .describe('The plant issue, pest or disease. If the photo is not a clear plant, say so.'),
  organicRemedies: zv4.string().describe('Organic remedies for the issue.'),
  inorganicRemedies: zv4.string().describe('Inorganic or chemical remedies for the issue.'),
  suggestedOrganicProducts: zv4
    .array(ProductSuggestionSchema)
    .describe('Up to 4 organic products to buy.'),
  suggestedInorganicProducts: zv4
    .array(ProductSuggestionSchema)
    .describe('Up to 4 inorganic products to buy.'),
  disclaimer: zv4
    .string()
    .describe('Friendly note: AI-generated diagnosis; confirm with a local expert.'),
});

type ProductSuggestion = zv4.infer<typeof ProductSuggestionSchema>;
type ProductSuggestionWithLink = ProductSuggestion & { buyLink: string; imageUrl?: string };

export type IdentifyPestOrDiseaseOutput = Omit<
  zv4.infer<typeof ModelOutputSchema>,
  'suggestedOrganicProducts' | 'suggestedInorganicProducts'
> & {
  suggestedOrganicProducts: ProductSuggestionWithLink[];
  suggestedInorganicProducts: ProductSuggestionWithLink[];
};

const TASK = `You are also an expert in plant pathology. The farmer has sent a photo of a plant. Diagnose the plant issue, pest or disease you can see, then suggest both organic and inorganic (chemical) remedies.

For each remedy type, list up to 4 commercially available products. For each product give its name (for example "Neem Oil Concentrate") and one or two keywords describing it.

End with a friendly disclaimer that this is an AI-generated diagnosis and that a local expert should confirm it.

If the photo does not show a plant, or is too unclear to judge, say that you can only analyse clear photos of plants, explain that no diagnosis or remedies can be given, and return empty product lists.`;

const MAX_PRODUCTS = 4;

function withBuyLink(product: ProductSuggestion): ProductSuggestionWithLink {
  return {
    ...product,
    buyLink: `https://www.amazon.com/s?k=${encodeURIComponent(product.name)}`,
  };
}

export async function identifyPestOrDisease(
  rawInput: IdentifyPestOrDiseaseInput
): Promise<IdentifyPestOrDiseaseOutput> {
  const input = IdentifyPestOrDiseaseInputSchema.parse(rawInput);

  const output = await generateStructured({
    flow: 'pest_identification',
    tier: 'vision',
    system: advisorSystem(TASK, input.language),
    content: [
      mediaBlock(input.photoDataUri),
      { type: 'text', text: 'Please diagnose the plant in this photo.' },
    ],
    schema: ModelOutputSchema,
    maxTokens: 8000,
  });

  return {
    ...output,
    suggestedOrganicProducts: output.suggestedOrganicProducts.slice(0, MAX_PRODUCTS).map(withBuyLink),
    suggestedInorganicProducts: output.suggestedInorganicProducts
      .slice(0, MAX_PRODUCTS)
      .map(withBuyLink),
  };
}
