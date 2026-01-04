
'use server';
/**
 * @fileOverview An AI agent that gets market prices for crops in a given location.
 *
 * - getMarketPrices - A function that handles getting market prices.
 * - GetMarketPricesInput - The input type for the getMarketPrices function.
 * - GetMarketPricesOutput - The return type for the getMarketPrices function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { primaryModel, fallbackModel } from '@/ai/model';

const GetMarketPricesInputSchema = z.object({
  location: z.string().describe('The location to get market prices for (e.g., a city, region, or country).'),
  language: z.string().describe('The language for the response (e.g., "English", "Polish", "Ukrainian").'),
});
export type GetMarketPricesInput = z.infer<typeof GetMarketPricesInputSchema>;

const MarketPriceSchema = z.object({
    crop: z.string().describe('The name of the crop.'),
    market: z.string().describe('The name of the nearby market.'),
    price: z.string().describe('The current price of the crop (e.g., "€2.5/kg", "₹2125/quintal", "$5/bushel"). The price must be a string including the local currency symbol and unit, translated appropriately for the requested language.'),
});

const GetMarketPricesOutputSchema = z.object({
  prices: z.array(MarketPriceSchema),
});
export type GetMarketPricesOutput = z.infer<typeof GetMarketPricesOutputSchema>;


export async function getMarketPrices(input: GetMarketPricesInput): Promise<GetMarketPricesOutput> {
  return getMarketPricesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getMarketPricesPrompt',
  input: {schema: GetMarketPricesInputSchema},
  output: {schema: GetMarketPricesOutputSchema},
  prompt: `You are a helpful assistant that provides current market prices for crops. Given a location, you must determine the correct local currency (e.g., EUR, PLN, INR, USD) and provide a list of 5 common crops with their prices at a nearby major market.

The 'price' field in the output MUST be a string that includes the correct local currency symbol and the unit (e.g., /kg, /quintal, /tonne, /bushel), and this entire string must be translated to the requested language.

IMPORTANT: You must provide your ENTIRE response, including crop names, market names, and fully formatted prices, in the following language: {{{language}}}

Location: {{{location}}}

Example response for "Mysore, India" in English (language: "English"):
{
  "prices": [
    { "crop": "Ragi (Finger Millet)", "market": "Mysore APMC Yard", "price": "₹3,500/quintal" },
    { "crop": "Paddy (Rice)", "market": "Mysore APMC Yard", "price": "₹2,800/quintal" },
    { "crop": "Maize", "market": "Mysore APMC Yard", "price": "₹2,100/quintal" },
    { "crop": "Tomato", "market": "Mysore APMC Yard", "price": "₹1,500/quintal" },
    { "crop": "Onion", "market": "Mysore APMC Yard", "price": "₹2,000/quintal" }
  ]
}

Example response for a location in France, in French (language: "French"):
{
  "prices": [
    { "crop": "Tomates", "market": "Marché de Rungis (Paris)", "price": "€2.8/kg" },
    { "crop": "Oignons", "market": "Marché de Rungis (Paris)", "price": "€1.2/kg" },
    { "crop": "Pommes de terre", "market": "Marché de Rungis (Paris)", "price": "€1.5/kg" },
    { "crop": "Carottes", "market": "Marché de Rungis (Paris)", "price": "€1.9/kg" },
    { "crop": "Blé", "market": "Euronext (France)", "price": "€230/tonne" }
  ]
}`,
});

const getMarketPricesFlow = ai.defineFlow(
  {
    name: 'getMarketPricesFlow',
    inputSchema: GetMarketPricesInputSchema,
    outputSchema: GetMarketPricesOutputSchema,
    cache: {
      duration: 3600, // 1 hour
    },
    rateLimit: {
      key: 'user',
      queries: 10,
      per: 'minute',
    },
  },
  async (input) => {
    let output;
    try {
      const result = await ai.generate({
        model: primaryModel,
        prompt: prompt,
        input: input,
      });
      output = result.output;
    } catch (e) {
      console.warn("Primary model failed for getMarketPricesFlow, trying fallback", e);
      const result = await ai.generate({
        model: fallbackModel,
        prompt: prompt,
        input: input,
      });
      output = result.output;
    }

    if (!output) {
      throw new Error('No output from prompt after trying primary and fallback models.');
    }
    return output;
  }
);
