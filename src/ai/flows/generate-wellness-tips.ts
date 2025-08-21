'use server';

/**
 * @fileOverview AI-powered wellness tip generator.
 *
 * - generateWellnessTips - A function that generates wellness tips based on user input.
 * - GenerateWellnessTipsInput - The input type for the generateWellnessTips function.
 * - GenerateWellnessTipsOutput - The return type for the generateWellnessTips function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWellnessTipsInputSchema = z.object({
  userProfile: z
    .string()
    .describe('Brief profile of the user including lifestyle, habits, and goals.'),
  specificConcerns: z
    .string()
    .optional()
    .describe('Specific wellness concerns or areas the user wants to improve.'),
});
export type GenerateWellnessTipsInput = z.infer<typeof GenerateWellnessTipsInputSchema>;

const GenerateWellnessTipsOutputSchema = z.object({
  wellnessTips: z.string().describe('AI-generated wellness tips tailored to the user.'),
});
export type GenerateWellnessTipsOutput = z.infer<typeof GenerateWellnessTipsOutputSchema>;

export async function generateWellnessTips(input: GenerateWellnessTipsInput): Promise<GenerateWellnessTipsOutput> {
  return generateWellnessTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateWellnessTipsPrompt',
  input: {schema: GenerateWellnessTipsInputSchema},
  output: {schema: GenerateWellnessTipsOutputSchema},
  prompt: `You are a wellness assistant providing personalized wellness tips to users.

  Based on the user profile and their specific concerns, generate actionable wellness tips to improve their overall well-being.

  User Profile: {{{userProfile}}}
  Specific Concerns: {{{specificConcerns}}}

  Wellness Tips:`,
});

const generateWellnessTipsFlow = ai.defineFlow(
  {
    name: 'generateWellnessTipsFlow',
    inputSchema: GenerateWellnessTipsInputSchema,
    outputSchema: GenerateWellnessTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
