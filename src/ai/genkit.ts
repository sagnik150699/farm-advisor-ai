import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const GOOGLE_AI_API_KEY =
  process.env.GOOGLE_GENAI_API_KEY ??
  process.env.GOOGLE_AI_API_KEY ??
  process.env.GEMINI_API_KEY;

if (!GOOGLE_AI_API_KEY) {
  throw new Error(
    'Missing Google AI API key. Add a secret named GOOGLE_GENAI_API_KEY (preferred), GOOGLE_AI_API_KEY, or GEMINI_API_KEY to your runtime environment (for Firebase App Hosting, create a secret with one of these names).',
  );
}

export const ai = genkit({
  plugins: [googleAI({apiKey: GOOGLE_AI_API_KEY})],
  model: 'googleai/gemini-2.5-flash-preview',
});
