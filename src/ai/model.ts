
'use server';
import { googleAI } from '@genkit-ai/google-genai';

// Define the primary and fallback models.
const primaryModelName = 'gemini-1.5-pro';
const fallbackModelName = 'gemini-1.5-flash';

// Export the model instances.
export const primaryModel = googleAI(primaryModelName);
export const fallbackModel = googleAI(fallbackModelName);
