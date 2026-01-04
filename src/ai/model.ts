
import { googleAI } from '@genkit-ai/google-genai';
import { ModelReference } from 'genkit/model';

// Read model names from environment variables with safe defaults.
const primaryModelName = process.env.GEMINI_PRIMARY_MODEL || 'gemini-2.5-pro';
const fallbackModelName = process.env.GEMINI_FALLBACK_MODEL || 'gemini-2.5-flash';

const ttsModelName = process.env.GEMINI_TTS_MODEL || 'gemini-2.5-flash-preview-tts';
const ttsFallbackModelName = process.env.GEMINI_TTS_FALLBACK_MODEL || 'gemini-2.5-pro-preview-tts';

// Export the model instances.
// Note: We are not using runtime validation here as Genkit flows are part of the server build
// and we want to avoid async operations at the module level.
// A proper implementation would involve a service locator or DI pattern.
// For this app, we rely on the fallback mechanism in each flow.
export const primaryModel: ModelReference<any> = googleAI(primaryModelName);
export const fallbackModel: ModelReference<any> = googleAI(fallbackModelName);
export const ttsModel: ModelReference<any> = googleAI(ttsModelName);
export const ttsFallbackModel: ModelReference<any> = googleAI(ttsFallbackModelName);
