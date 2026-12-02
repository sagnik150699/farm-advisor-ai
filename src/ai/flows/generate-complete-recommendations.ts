/**
 * @fileOverview Full farm recommendations, including the poly house option,
 * from an uploaded soil test report.
 *
 * - generateCompleteRecommendations - Reads the report and writes the advice.
 * - GenerateCompleteRecommendationsInput - The input type.
 * - GenerateCompleteRecommendationsOutput - The return type.
 */

import 'server-only';

import { z } from 'zod';
import * as zv4 from 'zod/v4';

import { countInputTokens, generateStructured, mediaBlock } from '@/ai/claude';
import { advisorSystem, tagged } from '@/ai/prompt';
import { guardError } from '@/lib/errors';

/** The upload form allows 4 MB; base64 adds a third. */
const MAX_REPORT_DATA_URI_LENGTH = 5_800_000;

/**
 * A soil report is a few pages. A PDF is billed per page whatever it holds,
 * so anything far beyond a real report is refused before it is paid for.
 */
const MAX_REPORT_INPUT_TOKENS = 50_000;

const GenerateCompleteRecommendationsInputSchema = z.object({
  soilTestReportDataUri: z
    .string()
    .regex(
      /^data:(image\/(png|jpe?g|webp|gif)|application\/pdf);base64,[A-Za-z0-9+/=]+$/,
      'Must be a base64-encoded PNG, JPEG, WebP, GIF or PDF data URI.'
    )
    .max(MAX_REPORT_DATA_URI_LENGTH),
  location: z.string().trim().min(1).max(200),
  language: z.string().min(1).max(400),
});
export type GenerateCompleteRecommendationsInput = z.infer<
  typeof GenerateCompleteRecommendationsInputSchema
>;

const OutputSchema = zv4.object({
  recommendation: zv4
    .string()
    .describe('Well-formatted markdown: crops, practices, poly house option, rotation plan, profit.'),
  disclaimer: zv4
    .string()
    .describe('Friendly note: AI-generated; consult a local agricultural expert for critical decisions.'),
});
export type GenerateCompleteRecommendationsOutput = zv4.infer<typeof OutputSchema>;

const TASK = `You are also an agricultural scientist specialising in soil health, crop management and protected cultivation (poly house / polyhouse / greenhouse / polytunnel farming) for profitability. The farmer has attached a soil test report and given the farm's location.

Read the report in detail. From its findings and the location, write clear, well-structured markdown covering:

1. **Best crops to plant:** 3 to 5 crops suited to these soil conditions and this location, with potential profitability in mind. Where it helps, say which do well in the open field and which would pay better under a poly house.
2. **Best farming practices:** soil preparation, fertiliser needs taken from the report's figures, irrigation (drip / fertigation) and pest management.
3. **Poly house farming option:** whether protected cultivation suits this farmer: the 1 to 3 crops that would gain most, a suitable structure type and covering material for the local climate, climate and humidity control, a drip and fertigation schedule, integrated pest and disease management inside the structure, and an indicative cost, yield and return comparison with the open field. If it is clearly not viable here, say so and why.
4. **Crop rotation plan:** a 2 to 3 year rotation using the recommended crops, with why it protects soil health and income; where a poly house is recommended, also a year-round cropping calendar for it.
5. **Maximising profit:** point out the choices that matter most for the farmer's return, including premium markets a poly house can open.

Give the disclaimer separately: these are AI-generated suggestions, and a local agricultural expert should be consulted for critical decisions.

If the attachment is not a soil test report, say so plainly in the recommendation instead of guessing values.`;

export async function generateCompleteRecommendations(
  rawInput: GenerateCompleteRecommendationsInput
): Promise<GenerateCompleteRecommendationsOutput> {
  const input = GenerateCompleteRecommendationsInputSchema.parse(rawInput);

  const system = advisorSystem(TASK, input.language);
  const content = [
    mediaBlock(input.soilTestReportDataUri),
    { type: 'text' as const, text: tagged('farm_details', `Location: ${input.location}`) },
  ];

  // Counting is free and exact; it keeps an oversized PDF from being billed.
  const measuredInputTokens = await countInputTokens({ tier: 'vision', system, content });
  if (measuredInputTokens > MAX_REPORT_INPUT_TOKENS) {
    throw guardError('input_too_large');
  }

  return generateStructured({
    flow: 'complete_recommendations',
    tier: 'vision',
    system,
    content,
    schema: OutputSchema,
    maxTokens: 14000,
    // The photo or PDF is read either way; most of this call's cost is the
    // long written plan. Low effort keeps the reasoning short (as in the
    // sister site, where it halved this flow's cost).
    effort: 'low',
    measuredInputTokens,
  });
}
