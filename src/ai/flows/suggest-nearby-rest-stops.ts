'use server';

/**
 * @fileOverview Suggests nearby rest stops based on recent fatigue alerts.
 *
 * - suggestNearbyRestStops - A function that suggests nearby rest stops, gas stations, or safe locations.
 * - SuggestNearbyRestStopsInput - The input type for the suggestNearbyRestStops function.
 * - SuggestNearbyRestStopsOutput - The return type for the suggestNearbyRestStops function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNearbyRestStopsInputSchema = z.object({
  fatigueAlertCount: z
    .number()
    .describe('The number of fatigue alerts in the recent past.'),
  currentLocation: z
    .string()
    .describe('The current GPS coordinates of the driver.'),
});

export type SuggestNearbyRestStopsInput = z.infer<typeof SuggestNearbyRestStopsInputSchema>;

const SuggestNearbyRestStopsOutputSchema = z.object({
  shouldSuggestRest: z
    .boolean()
    .describe('Whether the app should suggest a rest stop based on fatigue alert count.'),
  suggestions: z
    .array(z.string())
    .describe('An array of suggested nearby rest stops, gas stations, or safe locations.'),
});

export type SuggestNearbyRestStopsOutput = z.infer<typeof SuggestNearbyRestStopsOutputSchema>;

export async function suggestNearbyRestStops(
  input: SuggestNearbyRestStopsInput
): Promise<SuggestNearbyRestStopsOutput> {
  return suggestNearbyRestStopsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestNearbyRestStopsPrompt',
  input: {schema: SuggestNearbyRestStopsInputSchema},
  output: {schema: SuggestNearbyRestStopsOutputSchema},
  prompt: `You are a helpful assistant designed to provide suggestions for nearby rest stops, gas stations, or safe locations based on driver fatigue.

You will be provided with the number of recent fatigue alerts and the driver's current location.

Based on this information, determine if the app should suggest a rest stop to the driver.

If the fatigueAlertCount is greater than 3, you should suggest a rest.

Return a JSON object that contains a boolean value indicating whether the app should suggest a rest stop and an array of suggestions for nearby rest stops, gas stations, or safe locations.  The suggestions should be tailored to the driver's current location:  {{{currentLocation}}}.  If the fatigueAlertCount is low, the list of suggestions should be empty.

Fatigue Alert Count: {{{fatigueAlertCount}}}

Output:`,
});

const suggestNearbyRestStopsFlow = ai.defineFlow(
  {
    name: 'suggestNearbyRestStopsFlow',
    inputSchema: SuggestNearbyRestStopsInputSchema,
    outputSchema: SuggestNearbyRestStopsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
