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
import { primaryModel, fallbackModel } from '@/ai/model';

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
  prompt: `You are an expert agricultural scientist specializing in soil health, crop management, and protected cultivation (poly house / polyhouse / greenhouse / polytunnel farming) for profitability. A farmer has provided their soil test report and location. Your task is to provide a complete set of agricultural recommendations covering both open-field and poly house options where relevant.

Analyze the provided soil test report in detail. Based on the report's findings and the user's location, provide the following in a clear, well-structured response:

1.  **Best Crops to Plant:** Recommend 3-5 crops that are best suited for the soil conditions and location, with a focus on potential profitability. Where appropriate, indicate which crops perform well in open-field conditions and which would be more profitable under poly house / greenhouse cultivation.
2.  **Best Farming Practices:** Detail the specific farming practices the user should adopt. This should include advice on soil preparation, fertilizer requirements (based on the report), irrigation techniques (drip / fertigation), and pest management.
3.  **Poly House Farming Option:** Add a clearly labeled section that evaluates whether poly house farming (polyhouse, polytunnel, or greenhouse / protected cultivation) is suitable for this farmer. Cover: which 1-3 crops would benefit most under polyhouse, recommended polyhouse type and covering material for the local climate, climate and humidity control, drip irrigation and fertigation schedule, integrated pest and disease management inside the structure, and an indicative cost / yield / ROI comparison vs open-field. If poly house farming is clearly not viable for the location or budget, say so and explain why.
4.  **Crop Rotation Plan:** Suggest a 2-3 year crop rotation plan using the recommended crops to ensure long-term soil health and sustained profitability. Where polyhouse is recommended, also suggest a year-round polyhouse cropping calendar. Explain why this rotation is beneficial.
5.  **Maximize Profit:** Throughout your recommendations, emphasize strategies and choices that will lead to maximum profit for the farmer, including premium-market opportunities unlocked by polyhouse production.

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
  },
  async (input) => {
    let response;
    try {
      response = await prompt(input, { model: primaryModel });
    } catch (e) {
      console.warn("Primary model failed for completeRecommendationsFlow, trying fallback", e);
      response = await prompt(input, { model: fallbackModel });
    }

    if (!response || !response.output) {
      throw new Error('No output from prompt after trying primary and fallback models.');
    }
    return response.output;
  }
);
