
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

const GetMarketPricesInputSchema = z.object({
  location: z.string().describe('The location to get market prices for.'),
  language: z.string().describe('The language for the response (e.g., "English", "Polish", "Ukrainian").'),
});
export type GetMarketPricesInput = z.infer<typeof GetMarketPricesInputSchema>;

const MarketPriceSchema = z.object({
    crop: z.string().describe('The name of the crop.'),
    market: z.string().describe('The name of the nearby market.'),
    price: z.string().describe('The current price of the crop (e.g., "€2.5/kg", "€2125/ton"). The price must be formatted as a string including the currency symbol and unit, translated appropriately for the requested language.'),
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
  prompt: `You are a helpful assistant that provides current market prices for crops. Given a location, provide a list of 5 common crops with their prices at a nearby major market. Ensure the currency is relevant for the location (e.g., Euros for Europe).

The 'price' field in the output MUST be a string that includes the currency symbol and the unit (e.g., /kg, /ton), and this entire string must be translated to the requested language.

IMPORTANT: You must provide your ENTIRE response, including crop names, market names, and fully formatted prices, in the following language: {{{language}}}

Location: {{{location}}}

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
    let response;
    try {
      // First, try with the faster model
      response = await prompt(input, { model: 'googleai/gemini-2.5-flash' });
    } catch (e) {
      console.warn("Gemini 2.5 Flash failed for getMarketPrices, falling back to 2.5 Pro", e);
      // If flash fails, fallback to the more powerful model
      response = await prompt(input, { model: 'googleai/gemini-2.5-pro' });
    }

    return response.output!;
  }
);
