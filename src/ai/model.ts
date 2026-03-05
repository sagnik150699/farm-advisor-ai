/**
 * @fileOverview Centralized AI model configuration.
 * This file exports statically defined, validated model references for the application.
 * This approach avoids runtime errors and race conditions from dynamic model fetching.
 */
import { ai } from './genkit';

// Statically define the model names using the provider prefix.
const primaryModelName = "googleai/gemini-1.5-pro";
const fallbackModelName = "googleai/gemini-1.5-flash";
const cheapFallbackModelName = "googleai/gemini-1.5-flash";
const ttsModelName = "googleai/gemini-2.0-flash-exp-tts"; // Updated to known working TTS model name
const ttsFallbackModelName = "googleai/gemini-1.5-pro-002"; // Standard pro model as fallback

// Export the model instances using the Genkit instance model factory.
export const primaryModel = ai.model(primaryModelName);
export const fallbackModel = ai.model(fallbackModelName);
export const cheapFallbackModel = ai.model(cheapFallbackModelName);
export const ttsModel = ai.model(ttsModelName);
export const ttsFallbackModel = ai.model(ttsFallbackModelName);
