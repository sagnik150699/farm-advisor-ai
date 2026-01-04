
'use server';
/**
 * @fileOverview Centralized AI model configuration.
 * This file exports functions that provide validated model references for the application.
 * It uses a model registry to select the best available model at runtime, preventing 404 errors.
 */

import { googleAI } from '@genkit-ai/google-genai';
import { ModelReference } from 'genkit/model';
import { getPrimaryModelId, getFallbackModelId, getTtsModelId, getTtsFallbackModelId } from './model-registry';

// Note: We are not using runtime validation here as Genkit flows are part of the server build
// and we want to avoid async operations at the module level.
// The model-registry handles the runtime validation and selection logic.
export const primaryModel: ModelReference<any> = googleAI(getPrimaryModelId());
export const fallbackModel: ModelReference<any> = googleAI(getFallbackModelId());
export const ttsModel: ModelReference<any> = googleAI(getTtsModelId());
export const ttsFallbackModel: ModelReference<any> = googleAI(getTtsFallbackModelId());
