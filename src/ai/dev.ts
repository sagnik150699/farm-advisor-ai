'use server';
import { config } from 'dotenv';
config();

import './model-registry'; // Import the registry to start the validation process.

import '@/ai/flows/generate-crop-recommendations.ts';
import '@/ai/flows/identify-pests-and-diseases.ts';
import '@/ai/flows/get-location-details.ts';
import '@/ai/flows/get-weather-report.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/get-market-prices.ts';
import '@/ai/flows/guess-soil-type.ts';
import '@/ai/flows/follow-up-remedy-question.ts';
import '@/ai/flows/follow-up-crop-question.ts';
import '@/ai/flows/generate-complete-recommendations.ts';
import '@/ai/model.ts';
