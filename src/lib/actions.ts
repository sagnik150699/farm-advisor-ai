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
  console.log("Server action handlePestIdentification called. Photo size:", input.photoDataUri?.length);
  if (!input.photoDataUri || !input.photoDataUri.startsWith('data:image/')) {
    const error = 'Invalid or missing image data. Please provide a valid plant image.';
    console.error(error);
    return { success: false, error };
  }
  try {
    const result = await identifyPestOrDisease(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handlePestIdentification error:", error);
    return { success: false, error: error.message || 'The plant diagnosis service is temporarily unavailable.' };
  }
}

export async function handleLocationDetails(input: GetLocationDetailsInput) {
    console.log("Server action handleLocationDetails called with:", input);
    if (input.latitude === undefined || input.longitude === undefined) {
        return { success: false, error: 'Latitude and longitude are missing.' };
    }
    try {
        const result = await getLocationDetails(input);
        return { success: true, data: result };
    } catch (error: any) {
        console.error("handleLocationDetails error:", error);
        return { success: false, error: error.message || 'Failed to determine location details.' };
    }
}

export async function handleGetWeatherReport(input: GetWeatherReportInput) {
    try {
        const result = await getWeatherReport(input);
        return { success: true, data: result };
    } catch (error: any) {
        console.error("handleGetWeatherReport error:", error);
        return { success: false, error: error.message || 'Weather information is currently unavailable.' };
    }
}

export async function handleTextToSpeech(input: TextToSpeechInput) {
  try {
    const result = await textToSpeech(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleTextToSpeech error:", error);
    return { success: false, error: error.message || 'Audio generation failed.' };
  }
}

export async function handleGetMarketPrices(input: GetMarketPricesInput) {
  try {
    const result = await getMarketPrices(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleGetMarketPrices error:", error);
    return { success: false, error: error.message || 'Market data is currently unavailable.' };
  }
}

export async function handleGuessSoilType(input: GuessSoilTypeInput) {
  try {
    const result = await guessSoilType(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleGuessSoilType error:", error);
    return { success: false, error: error.message || 'Soil analysis guess failed.' };
  }
}

export async function handleFollowUpRemedyQuestion(input: FollowUpRemedyQuestionInput) {
  try {
    const result = await followUpRemedyQuestion(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleFollowUpRemedyQuestion error:", error);
    return { success: false, error: error.message || 'Failed to answer follow-up question.' };
  }
}

export async function handleFollowUpCropQuestion(input: FollowUpCropQuestionInput) {
  try {
    const result = await followUpCropQuestion(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleFollowUpCropQuestion error:", error);
    return { success: false, error: error.message || 'Failed to answer follow-up question.' };
  }
}

export async function handleCompleteRecommendation(input: GenerateCompleteRecommendationsInput) {
  try {
    const result = await generateCompleteRecommendations(input);
    return { success: true, data: result };
  } catch (error: any) {
    console.error("handleCompleteRecommendation error:", error);
    return { success: false, error: error.message || 'Full recommendation service failed.' };
  }
}
