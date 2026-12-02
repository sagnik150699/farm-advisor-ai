/**
 * @fileOverview Answers a farmer's follow-up question about a plant remedy.
 *
 * - followUpRemedyQuestion - Answers the question.
 * - FollowUpRemedyQuestionInput - The input type.
 * - FollowUpRemedyQuestionOutput - The return type.
 */

import 'server-only';

import { z } from 'zod';

import { generateText } from '@/ai/claude';
import { advisorSystem, tagged } from '@/ai/prompt';

const FollowUpRemedyQuestionInputSchema = z.object({
  diagnosis: z.string().max(20000),
  remedy: z.string().max(20000),
  question: z.string().trim().min(1).max(2000),
  language: z.string().min(1).max(400),
});
export type FollowUpRemedyQuestionInput = z.infer<typeof FollowUpRemedyQuestionInputSchema>;

export type FollowUpRemedyQuestionOutput = { answer: string };

const TASK = `The farmer received the plant diagnosis in the <diagnosis> tags and the suggested remedy in the <remedy> tags, and now asks the question in the <question> tags. Answer that question directly, clearly and concisely, using the diagnosis and remedy as context. Reply with the answer only, as plain text.`;

export async function followUpRemedyQuestion(
  rawInput: FollowUpRemedyQuestionInput
): Promise<FollowUpRemedyQuestionOutput> {
  const input = FollowUpRemedyQuestionInputSchema.parse(rawInput);

  const answer = await generateText({
    flow: 'follow_up_remedy',
    tier: 'advice',
    system: advisorSystem(TASK, input.language),
    content: [
      tagged('diagnosis', input.diagnosis),
      tagged('remedy', input.remedy),
      tagged('question', input.question),
    ].join('\n\n'),
    maxTokens: 3000,
  });

  return { answer };
}
