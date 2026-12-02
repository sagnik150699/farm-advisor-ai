/**
 * @fileOverview Crop recommendations from a farm's location, soil and climate.
 *
 * - generateCropRecommendations - Returns the three best-suited crops as formatted text.
 * - GenerateCropRecommendationsInput - The input type.
 */

import 'server-only';

import { z } from 'zod';
import * as zv4 from 'zod/v4';

import { generateStructured } from '@/ai/claude';
import { advisorSystem, tagged } from '@/ai/prompt';

const GenerateCropRecommendationsInputSchema = z.object({
  location: z.string().trim().min(1).max(200),
  soilType: z.string().trim().min(1).max(500),
  weatherPatterns: z.string().trim().min(1).max(500),
  language: z.string().min(1).max(400),
});
export type GenerateCropRecommendationsInput = z.infer<typeof GenerateCropRecommendationsInputSchema>;
export type GenerateCropRecommendationsOutput = { cropRecommendations: string };

const OutputSchema = zv4.object({
  introduction: zv4.string().describe('Short paragraph explaining the overall recommendation.'),
  cropRecommendations: zv4
    .array(
      zv4.object({
        crop: zv4.string().describe('Crop name.'),
        reason: zv4.string().describe('Brief reason this crop suits the farm.'),
      })
    )
    .describe('The 3 recommended crops.'),
  disclaimer: zv4
    .string()
    .describe('Friendly note: AI-generated; consult a local agricultural expert for critical decisions.'),
});

const TASK = `Recommend the 3 crops best suited to this farm, judging by its location, soil type and weather pattern. Give a short introduction that explains the overall recommendation, then each crop with a brief reason.

When the climate is harsh (extreme heat, frost, heavy rain), when high-value horticultural crops (tomato, capsicum, cucumber, leafy greens, exotic vegetables, cut flowers) are a fit, or when the farmer asks about poly house / polyhouse / greenhouse / protected cultivation, say briefly whether a poly house would improve yield, quality, off-season production, water use or pest control, and which of the recommended crops would suit it.

End with a friendly disclaimer that these are AI-generated suggestions and that a local agricultural expert should be consulted for critical decisions.`;

export async function generateCropRecommendations(
  rawInput: GenerateCropRecommendationsInput
): Promise<GenerateCropRecommendationsOutput> {
  const input = GenerateCropRecommendationsInputSchema.parse(rawInput);

  const output = await generateStructured({
    flow: 'crop_recommendations',
    tier: 'advice',
    system: advisorSystem(TASK, input.language),
    content: tagged(
      'farm_details',
      `Location: ${input.location}\nSoil type: ${input.soilType}\nWeather pattern: ${input.weatherPatterns}`
    ),
    schema: OutputSchema,
    maxTokens: 4000,
  });

  const crops = output.cropRecommendations
    .map((rec) => `**${rec.crop}:** ${rec.reason}`)
    .join('\n\n');

  return {
    cropRecommendations: `${output.introduction}\n\n${crops}\n\n*${output.disclaimer}*`,
  };
}
