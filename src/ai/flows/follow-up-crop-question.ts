/**
 * @fileOverview Answers a farmer's follow-up question about a crop recommendation.
 *
 * - followUpCropQuestion - Answers the question.
 * - FollowUpCropQuestionInput - The input type.
 * - FollowUpCropQuestionOutput - The return type.
 */

import 'server-only';

import { z } from 'zod';

import { generateText } from '@/ai/claude';
import { advisorSystem, tagged } from '@/ai/prompt';

const FollowUpCropQuestionInputSchema = z.object({
  recommendation: z.string().max(20000),
  question: z.string().trim().min(1).max(2000),
  language: z.string().min(1).max(400),
});
export type FollowUpCropQuestionInput = z.infer<typeof FollowUpCropQuestionInputSchema>;

export type FollowUpCropQuestionOutput = { answer: string };

const TASK = `The farmer received the crop recommendation shown in the <recommendation> tags and now asks the question in the <question> tags. Answer that question directly, clearly and concisely, using the recommendation as context. Reply with the answer only, as plain text.`;

export async function followUpCropQuestion(
  rawInput: FollowUpCropQuestionInput
): Promise<FollowUpCropQuestionOutput> {
  const input = FollowUpCropQuestionInputSchema.parse(rawInput);

  const answer = await generateText({
    flow: 'follow_up_crop',
    tier: 'advice',
    system: advisorSystem(TASK, input.language),
    content: `${tagged('recommendation', input.recommendation)}\n\n${tagged('question', input.question)}`,
    maxTokens: 3000,
  });

  return { answer };
}
