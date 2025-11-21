
'use server';
/**
 * @fileOverview A comprehensive agricultural recommendation AI agent.
 *
 * - generateCompleteRecommendations - A function that handles the complete recommendation process based on a soil report.
 * - GenerateCompleteRecommendationsInput - The input type for the generateCompleteRecommendations function.
 * - GenerateCompleteRecommendationsOutput - The return type for the generateCompleteRecommendations function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import type {GenerateOptions} from 'genkit';

const GenerateCompleteRecommendationsInputSchema = z.object({
  soilTestReportDataUri: z
    .string()
    .describe(
      "The user's soil test report, as a data URI that must include a MIME type and use Base64 encoding. It could be an image or a PDF. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  location: z.string().describe('The location of the farm.'),
  language: z.string().describe('The language for the response (e.g., "English", "Polish", "Ukrainian").'),
});
export type GenerateCompleteRecommendationsInput = z.infer<typeof GenerateCompleteRecommendationsInputSchema>;

const GenerateCompleteRecommendationsOutputSchema = z.object({
  recommendation: z.string().describe('A detailed, well-formatted markdown string containing the full agricultural recommendation. It should include sections for suggested crops, farming practices, and crop rotation strategies for maximum profit.'),
  disclaimer: z.string().describe('A friendly disclaimer stating that these are AI-generated suggestions and local experts should be consulted for critical decisions.'),
});
export type GenerateCompleteRecommendationsOutput = z.infer<typeof GenerateCompleteRecommendationsOutputSchema>;

export async function generateCompleteRecommendations(input: GenerateCompleteRecommendationsInput): Promise<GenerateCompleteRecommendationsOutput> {
  return completeRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCompleteRecommendationsPrompt',
  input: { schema: GenerateCompleteRecommendationsInputSchema },
  output: { schema: GenerateCompleteRecommendationsOutputSchema },
  prompt: `You are an expert agricultural scientist specializing in soil health and crop management for profitability. A farmer has provided their soil test report and location. Your task is to provide a complete set of agricultural recommendations.

Analyze the provided soil test report in detail. Based on the report's findings and the user's location, provide the following in a clear, well-structured response:

1.  **Best Crops to Plant:** Recommend 3-5 crops that are best suited for the soil conditions and location, with a focus on potential profitability.
2.  **Best Farming Practices:** Detail the specific farming practices the user should adopt. This should include advice on soil preparation, fertilizer requirements (based on the report), irrigation techniques, and pest management.
3.  **Crop Rotation Plan:** Suggest a 2-3 year crop rotation plan using the recommended crops to ensure long-term soil health and sustained profitability. Explain why this rotation is beneficial.
4.  **Maximize Profit:** Throughout your recommendations, emphasize strategies and choices that will lead to maximum profit for the farmer.

Finally, include a friendly disclaimer. The disclaimer should state that these are AI-generated suggestions and that for critical decisions, consulting a local agricultural expert is highly recommended.

IMPORTANT: You must respond entirely in the following language: {{{language}}}

Location: {{{location}}}
Soil Test Report: {{media url=soilTestReportDataUri}}
`,
});


const completeRecommendationsFlow = ai.defineFlow(
  {
    name: 'completeRecommendationsFlow',
    inputSchema: GenerateCompleteRecommendationsInputSchema,
    outputSchema: GenerateCompleteRecommendationsOutputSchema,
    rateLimit: {
      key: 'user',
      queries: 5,
      per: 'minute', // This is a more intensive task, so lower rate limit
    },
  },
  async (input) => {
    let response;
    try {
        response = await prompt(input, { model: 'googleai/gemini-1.5-pro-preview-0514' });
    } catch(e) {
        console.error("Gemini 1.5 Pro failed for generateCompleteRecommendations, falling back to Flash", e);
        try {
            response = await prompt(input, { model: 'googleai/gemini-2.5-flash-preview' });
        } catch (e2) {
            console.error("Gemini 2.5 Flash also failed for generateCompleteRecommendations", e2);
            throw e2; // Re-throw the second error if fallback also fails
        }
    }

    const output = response.output;
    if (!output) {
      throw new Error('No output from prompt');
    }
    return output;
  }
);
