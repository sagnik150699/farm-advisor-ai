
import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const ai = genkit({
  plugins: [
    googleAI({
      // Specify the API version if needed, or rely on the default
      // apiVersion: 'v1beta', 
    }),
  ],
  // The model is now specified in each prompt definition.
  // We are leaving this commented out to avoid global misconfiguration.
  // model: 'googleai/gemini-1.5-flash-latest', 
});
