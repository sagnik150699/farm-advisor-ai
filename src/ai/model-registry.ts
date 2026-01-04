
/**
 * @fileoverview Model Registry for runtime model validation and selection.
 * This module fetches the list of available models from the Google AI API
 * and selects the best available model based on a preferred list.
 * This prevents 404 errors from using deprecated or unavailable model names.
 */

// #region Model Candidates
// The preferred order of models for text/vision generation.
const PRIMARY_CANDIDATES = [
  "gemini-2.5-pro-preview", // Most powerful, try first
  "gemini-2.5-pro",
  "gemini-2.5-flash-preview",
  "gemini-2.5-flash",
  "gemini-2.0-flash",
];

// The preferred order of models for text-to-speech.
const TTS_CANDIDATES = [
  "gemini-2.5-flash-preview-tts",
  "gemini-2.5-pro-preview-tts",
];
// #endregion

// #region Environment Overrides
const primaryModelOverride = process.env.GEMINI_PRIMARY_MODEL;
const fallbackModelOverride = process.env.GEMINI_FALLBACK_MODEL;
const ttsModelOverride = process.env.GEMINI_TTS_MODEL;
const ttsFallbackModelOverride = process.env.GEMINI_TTS_FALLBACK_MODEL;
// #endregion

// #region Model Selection Logic
let primaryModelId: string | null = null;
let fallbackModelId: string | null = null;
let ttsModelId: string | null = null;
let ttsFallbackModelId: string | null = null;

// This function finds the first available model from a list of candidates.
function findAvailableModel(candidates: string[], availableModels: Set<string>): string | null {
  for (const model of candidates) {
    if (availableModels.has(model)) {
      return model;
    }
  }
  return null;
}

// Immediately invoked function to fetch and validate models at startup.
(async () => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY environment variable is not set.');
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    const data = await response.json();
    const availableModels = new Set(data.models.map((m: any) => m.name.replace('models/', '')));
    
    // Validate and select primary/fallback models for `generateContent`
    const availablePrimary = Array.from(availableModels).filter(modelId => {
        const modelData = data.models.find((m: any) => m.name.includes(modelId));
        return modelData?.supportedGenerationMethods?.includes('generateContent');
    });
    const availablePrimarySet = new Set(availablePrimary);

    // Primary model selection
    if (primaryModelOverride && availablePrimarySet.has(primaryModelOverride)) {
      primaryModelId = primaryModelOverride;
      console.log(`Using primary model from ENV var: ${primaryModelId}`);
    } else {
      primaryModelId = findAvailableModel(PRIMARY_CANDIDATES, availablePrimarySet);
      console.log(`Using detected primary model: ${primaryModelId}`);
    }
    if (primaryModelOverride && !availablePrimarySet.has(primaryModelOverride)) {
        console.warn(`Warning: GEMINI_PRIMARY_MODEL '${primaryModelOverride}' is not available or doesn't support generateContent. Falling back to default.`);
    }

    // Fallback model selection
    const remainingCandidates = PRIMARY_CANDIDATES.slice(PRIMARY_CANDIDATES.indexOf(primaryModelId!) + 1);
    if (fallbackModelOverride && availablePrimarySet.has(fallbackModelOverride)) {
      fallbackModelId = fallbackModelOverride;
      console.log(`Using fallback model from ENV var: ${fallbackModelId}`);
    } else {
      fallbackModelId = findAvailableModel(remainingCandidates, availablePrimarySet) || primaryModelId;
      console.log(`Using detected fallback model: ${fallbackModelId}`);
    }

    // Validate and select TTS models
    const availableTtsSet = new Set(Array.from(availableModels).filter(id => TTS_CANDIDATES.includes(id)));

    // TTS model selection
    if (ttsModelOverride && availableTtsSet.has(ttsModelOverride)) {
        ttsModelId = ttsModelOverride;
        console.log(`Using TTS model from ENV var: ${ttsModelId}`);
    } else {
        ttsModelId = findAvailableModel(TTS_CANDIDATES, availableTtsSet);
        console.log(`Using detected TTS model: ${ttsModelId}`);
    }
    if (ttsModelOverride && !availableTtsSet.has(ttsModelOverride)) {
        console.warn(`Warning: GEMINI_TTS_MODEL '${ttsModelOverride}' is not available. Falling back to default.`);
    }

    // TTS fallback model selection
    const remainingTtsCandidates = TTS_CANDIDATES.slice(TTS_CANDIDATES.indexOf(ttsModelId!) + 1);
    if (ttsFallbackModelOverride && availableTtsSet.has(ttsFallbackModelOverride)) {
        ttsFallbackModelId = ttsFallbackModelOverride;
        console.log(`Using TTS fallback model from ENV var: ${ttsFallbackModelId}`);
    } else {
        ttsFallbackModelId = findAvailableModel(remainingTtsCandidates, availableTtsSet) || ttsModelId;
        console.log(`Using detected TTS fallback model: ${ttsFallbackModelId}`);
    }

  } catch (error) {
    console.error("Fatal: Could not initialize model registry. Using safe defaults.", error);
    // Set safe, hardcoded defaults if the API call fails.
    primaryModelId = "gemini-2.5-pro";
    fallbackModelId = "gemini-2.5-flash";
    ttsModelId = "gemini-2.5-flash-preview-tts";
    ttsFallbackModelId = "gemini-2.5-pro-preview-tts";
  }
})();

// Export getter functions to be used by the rest of the application.
export function getPrimaryModelId(): string {
  return primaryModelId || "gemini-2.5-pro"; // Default in case async init hasn't finished
}

export function getFallbackModelId(): string {
  return fallbackModelId || "gemini-2.5-flash";
}

export function getTtsModelId(): string {
    return ttsModelId || "gemini-2.5-flash-preview-tts";
}

export function getTtsFallbackModelId(): string {
    return ttsFallbackModelId || "gemini-2.5-pro-preview-tts";
}
