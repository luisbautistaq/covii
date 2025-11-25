'use server';

/**
 * @fileOverview Summarizes fatigue events from a driving session.
 *
 * - summarizeFatigueEvents - A function that summarizes fatigue events.
 * - SummarizeFatigueEventsInput - The input type for the summarizeFatigueEvents function.
 * - SummarizeFatigueEventsOutput - The return type for the summarizeFatigueEvents function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeFatigueEventsInputSchema = z.array(
  z.object({
    date: z.string().describe('The date of the fatigue event.'),
    time: z.string().describe('The time of the fatigue event.'),
    duration: z.string().describe('The duration of the fatigue event.'),
  })
).describe('An array of fatigue event objects.');

export type SummarizeFatigueEventsInput = z.infer<
  typeof SummarizeFatigueEventsInputSchema
>;

const SummarizeFatigueEventsOutputSchema = z.object({
  summary: z.string().describe('A summary of the fatigue events.'),
});

export type SummarizeFatigueEventsOutput = z.infer<
  typeof SummarizeFatigueEventsOutputSchema
>;

export async function summarizeFatigueEvents(
  input: SummarizeFatigueEventsInput
): Promise<SummarizeFatigueEventsOutput> {
  return summarizeFatigueEventsFlow(input);
}

const summarizeFatigueEventsPrompt = ai.definePrompt({
  name: 'summarizeFatigueEventsPrompt',
  input: {schema: SummarizeFatigueEventsInputSchema},
  output: {schema: SummarizeFatigueEventsOutputSchema},
  prompt: `You are an AI assistant that summarizes fatigue events from a driving session.

  Analyze the following fatigue events and provide a summary of the driving session's fatigue events, including the frequency and duration of alerts, so the user can understand their driving patterns and potential drowsiness issues.

  Fatigue Events:
  {{#each this}}
  - Date: {{date}}, Time: {{time}}, Duration: {{duration}}
  {{/each}}
  `,
});

const summarizeFatigueEventsFlow = ai.defineFlow(
  {
    name: 'summarizeFatigueEventsFlow',
    inputSchema: SummarizeFatigueEventsInputSchema,
    outputSchema: SummarizeFatigueEventsOutputSchema,
  },
  async input => {
    const {output} = await summarizeFatigueEventsPrompt(input);
    return output!;
  }
);
