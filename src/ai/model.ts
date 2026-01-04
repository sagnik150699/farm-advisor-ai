/**
 * @fileOverview Centralized AI model configuration.
 * This file exports statically defined, validated model references for the application.
 * This approach avoids runtime errors and race conditions from dynamic model fetching.
 */
import { googleAI } from '@genkit-ai/google-genai';
import type { ModelReference } from 'genkit/model';

// Statically define the model names. These are known to be stable and supported.
const primaryModelName = "gemini-2.5-pro";
const fallbackModelName = "gemini-2.5-flash";
const cheapFallbackModelName = "gemini-2.5-flash-lite";
const ttsModelName = "gemini-2.5-flash-preview-tts";
const ttsFallbackModelName = "gemini-2.5-pro-preview-tts";

// Export the model instances. These are now stable and can be imported directly.
export const primaryModel: ModelReference<any> = googleAI.model(primaryModelName);
export const fallbackModel: ModelReference<any> = googleAI.model(fallbackModelName);
export const cheapFallbackModel: ModelReference<any> = googleAI.model(cheapFallbackModelName);
export const ttsModel: ModelReference<any> = googleAI.model(ttsModelName);
export const ttsFallbackModel: ModelReference<any> = googleAI.model(ttsFallbackModelName);
