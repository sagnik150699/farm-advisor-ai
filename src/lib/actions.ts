'use server';

import { generateCropRecommendations, type GenerateCropRecommendationsInput } from '@/ai/flows/generate-crop-recommendations';
import { identifyPestOrDisease, type IdentifyPestOrDiseaseInput } from '@/ai/flows/identify-pests-and-diseases';
import { getLocationDetails, type GetLocationDetailsInput } from '@/ai/flows/get-location-details';
import { getWeatherReport, type GetWeatherReportInput } from '@/ai/flows/get-weather-report';
import { textToSpeech, type TextToSpeechInput } from '@/ai/flows/text-to-speech';
import { getMarketPrices, type GetMarketPricesInput } from '@/ai/flows/get-market-prices';
import { guessSoilType, type GuessSoilTypeInput } from '@/ai/flows/guess-soil-type';
import { followUpRemedyQuestion, type FollowUpRemedyQuestionInput } from '@/ai/flows/follow-up-remedy-question';
import { followUpCropQuestion, type FollowUpCropQuestionInput } from '@/ai/flows/follow-up-crop-question';
import { generateCompleteRecommendations, type GenerateCompleteRecommendationsInput } from '@/ai/flows/generate-complete-recommendations';


export async function handleCropRecommendation(input: GenerateCropRecommendationsInput) {
  try {
    const result = await generateCropRecommendations(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleCropRecommendation error:", error);
    return { success: false, error: error.message || 'Failed to get crop recommendations. Please check your connection or try again later.' };
  }
}

export async function handlePestIdentification(input: IdentifyPestOrDiseaseInput) {
  if (!input.photoDataUri || !input.photoDataUri.startsWith('data:image/')) {
    const error = 'Invalid or missing image data for pest identification. Please provide a valid image.';
    console.error(error);
    return { success: false, error };
  }
  try {
    const result = await identifyPestOrDisease(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handlePestIdentification error:", error);
    return { success: false, error: error.message || 'Failed to identify pest or disease. The AI may be unavailable, or the image may be invalid.' };
  }
}

export async function handleLocationDetails(input: GetLocationDetailsInput) {
    if (input.latitude === undefined || input.longitude === undefined) {
        return { success: false, error: 'Latitude and longitude are missing.' };
    }
    try {
        const result = await getLocationDetails(input);
        return { success: true, data: result };
    } catch (error: any) {
        console.error("handleLocationDetails error:", error);
        return { success: false, error: error.message || 'Failed to get location details. Please try again.' };
    }
}

export async function handleGetWeatherReport(input: GetWeatherReportInput) {
    try {
        const result = await getWeatherReport(input);
        return { success: true, data: result };
    } catch (error: any) {
        console.error("handleGetWeatherReport error:", error);
        return { success: false, error: error.message || 'Failed to get weather report. Please check the location and try again.' };
    }
}

export async function handleTextToSpeech(input: TextToSpeechInput) {
  try {
    const result = await textToSpeech(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleTextToSpeech error:", error);
    return { success: false, error: error.message || 'Failed to generate audio. The text-to-speech service may be temporarily unavailable.' };
  }
}

export async function handleGetMarketPrices(input: GetMarketPricesInput) {
  try {
    const result = await getMarketPrices(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleGetMarketPrices error:", error);
    return { success: false, error: error.message || 'Failed to get market prices. Please check the location and try again.' };
  }
}

export async function handleGuessSoilType(input: GuessSoilTypeInput) {
  try {
    const result = await guessSoilType(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleGuessSoilType error:", error);
    return { success: false, error: error.message || 'Failed to guess soil type. Please select one manually.' };
  }
}

export async function handleFollowUpRemedyQuestion(input: FollowUpRemedyQuestionInput) {
  try {
    const result = await followUpRemedyQuestion(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleFollowUpRemedyQuestion error:", error);
    return { success: false, error: error.message || 'Failed to get a follow-up answer. The AI may be temporarily unavailable.' };
  }
}

export async function handleFollowUpCropQuestion(input: FollowUpCropQuestionInput) {
  try {
    const result = await followUpCropQuestion(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleFollowUpCropQuestion error:", error);
    return { success: false, error: error.message || 'Failed to get a follow-up answer. The AI may be temporarily unavailable.' };
  }
}

export async function handleCompleteRecommendation(input: GenerateCompleteRecommendationsInput) {
  try {
    const result = await generateCompleteRecommendations(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleCompleteRecommendation error:", error);
    return { success: false, error: error.message || 'Failed to get complete recommendations. The AI may be unavailable or the uploaded file may be invalid.' };
  }
}
