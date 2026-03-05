/**
 * @fileOverview Centralized AI model configuration.
 * This file exports statically defined model name strings for the application.
 * In Genkit v1.27+, models are referenced by their string name
 * passed directly to the `model` option in prompts and flows.
 */

// Export the model name strings using the provider prefix.
// These are passed directly to the `model` option in ai.definePrompt / ai.generate calls.
export const primaryModel = "googleai/gemini-2.5-flash";
export const fallbackModel = "googleai/gemini-2.0-flash";
export const cheapFallbackModel = "googleai/gemini-2.0-flash-lite";
export const ttsModel = "googleai/gemini-2.5-flash-preview-tts";
export const ttsFallbackModel = "googleai/gemini-2.5-pro-preview-tts";
