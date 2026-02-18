'use server';
/**
 * @fileOverview A Genkit flow for matching a student's profile to an internship opportunity.
 *
 * - smartMatchInternshipForStudent - A function that calculates a match score and reasoning
 *   between a student's profile and an internship's requirements.
 * - SmartMatchInternshipForStudentInput - The input type for the smartMatchInternshipForStudent function.
 * - SmartMatchInternshipForStudentOutput - The return type for the smartMatchInternshipForStudent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmartMatchInternshipForStudentInputSchema = z.object({
  studentSkills: z.array(z.string()).describe("A list of the student's skills."),
  studentEducation: z
    .array(z.string())
    .describe("A list of the student's educational background."),
  studentExperience: z
    .array(z.string())
    .describe("A list of the student's work or project experience."),
  internshipRequirements: z
    .array(z.string())
    .describe("A list of requirements for the internship."),
  internshipDescription: z.string().describe("A detailed description of the internship."),
  companyDescription: z
    .string()
    .describe("A detailed description of the company offering the internship."),
});
export type SmartMatchInternshipForStudentInput = z.infer<
  typeof SmartMatchInternshipForStudentInputSchema
>;

const SmartMatchInternshipForStudentOutputSchema = z.object({
  matchScore: z
    .number()
    .min(0)
    .max(100)
    .describe("A match score between 0 and 100, indicating suitability."),
  matchReasoning: z
    .string()
    .describe("A detailed explanation for the given match score."),
});
export type SmartMatchInternshipForStudentOutput = z.infer<
  typeof SmartMatchInternshipForStudentOutputSchema
>;

export async function smartMatchInternshipForStudent(
  input: SmartMatchInternshipForStudentInput
): Promise<SmartMatchInternshipForStudentOutput> {
  return smartMatchInternshipForStudentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartMatchInternshipForStudentPrompt',
  input: { schema: SmartMatchInternshipForStudentInputSchema },
  output: { schema: SmartMatchInternshipForStudentOutputSchema },
  prompt: `You are an expert career advisor specializing in matching student profiles to internship opportunities. Your task is to analyze a student's profile and an internship's details, then provide a match score from 0 to 100, and a detailed reasoning for that score.

Consider the following student's profile:
Skills:
{{#each studentSkills}}- {{this}}
{{/each}}
Education:
{{#each studentEducation}}- {{this}}
{{/each}}
Experience:
{{#each studentExperience}}- {{this}}
{{/each}}

Consider the following internship details:
Requirements:
{{#each internshipRequirements}}- {{this}}
{{/each}}
Description: {{{internshipDescription}}}
Company Description: {{{companyDescription}}}

Based on the above information, provide a match score (0-100) and a comprehensive explanation detailing why the student is a good, moderate, or poor fit for this internship. Focus on how the student's skills, education, and experience align with the internship requirements, description, and the overall company description.`,
});

const smartMatchInternshipForStudentFlow = ai.defineFlow(
  {
    name: 'smartMatchInternshipForStudentFlow',
    inputSchema: SmartMatchInternshipForStudentInputSchema,
    outputSchema: SmartMatchInternshipForStudentOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
