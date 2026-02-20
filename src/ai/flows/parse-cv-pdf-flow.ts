'use server';
/**
 * @fileOverview A Genkit flow for parsing a student's CV/resume from a PDF.
 *
 * - parseCvPdf - A function that extracts profile details from a CV PDF file.
 * - ParseCvPdfInput - The input type for the parseCvPdf function.
 * - ParseCvPdfOutput - The return type for the parseCvPdf function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Schemas for nested objects, mirroring lib/types.ts but for Zod
const EducationSchema = z.object({
  institutionName: z.string().describe("The name of the educational institution."),
  degree: z.string().describe("The degree obtained (e.g., 'Bachelor of Science')."),
  fieldOfStudy: z.string().describe("The main area of study (e.g., 'Computer Science')."),
  startDate: z.string().describe("The start date of the education, in YYYY-MM-DD format."),
  endDate: z.string().optional().describe("The end date of the education, in YYYY-MM-DD format. Leave empty if ongoing."),
  description: z.string().optional().describe("Any additional details about the education."),
});

const ExperienceSchema = z.object({
  title: z.string().describe("The job title or role."),
  companyName: z.string().describe("The name of the company or organization."),
  location: z.string().optional().describe("The location of the work."),
  startDate: z.string().describe("The start date of the experience, in YYYY-MM-DD format."),
  endDate: z.string().optional().describe("The end date of the experience, in YYYY-MM-DD format. Leave empty if current."),
  description: z.string().describe("A description of responsibilities and achievements, preferably using bullet points formatted into a single string."),
});


export const ParseCvPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF file of a student's CV or resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ParseCvPdfInput = z.infer<typeof ParseCvPdfInputSchema>;

export const ParseCvPdfOutputSchema = z.object({
    firstName: z.string().optional().describe("The first name of the student."),
    lastName: z.string().optional().describe("The last name of the student."),
    headline: z.string().optional().describe("A professional headline for the student."),
    summary: z.string().optional().describe("A professional summary or 'About Me' section."),
    skills: z.array(z.string()).optional().describe("A list of skills extracted from the CV."),
    education: z.array(EducationSchema).optional().describe("A list of educational experiences."),
    experience: z.array(ExperienceSchema).optional().describe("A list of work or project experiences."),
    location: z.string().optional().describe("The student's city and country."),
    contactNumber: z.string().optional().describe("The student's phone number."),
    portfolioUrl: z.string().url().optional().describe("A URL to a personal portfolio."),
    linkedinProfileUrl: z.string().url().optional().describe("A URL to a LinkedIn profile."),
    githubProfileUrl: z.string().url().optional().describe("A URL to a GitHub profile."),
});
export type ParseCvPdfOutput = z.infer<typeof ParseCvPdfOutputSchema>;


export async function parseCvPdf(
  input: ParseCvPdfInput
): Promise<ParseCvPdfOutput> {
  return parseCvPdfFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseCvPdfPrompt',
  input: { schema: ParseCvPdfInputSchema },
  output: { schema: ParseCvPdfOutputSchema },
  prompt: `You are an expert HR data extraction agent. Your task is to analyze the provided CV/resume PDF and extract the relevant information into a structured JSON format. Be precise and thorough. If a field is not present, omit it.

Analyze the following document:
{{media url=pdfDataUri}}

Extract the following details:
- firstName: The student's first name.
- lastName: The student's last name.
- headline: A short professional headline.
- summary: A professional summary or 'About Me' section.
- skills: An array of technical and soft skills.
- education: An array of educational experiences, each with institutionName, degree, fieldOfStudy, startDate, and endDate. Format dates as YYYY-MM-DD. Infer the year if not specified.
- experience: An array of work/project experiences, each with title, companyName, location, startDate, endDate, and a description. Format dates as YYYY-MM-DD.
- contact details: Extract location, contactNumber, portfolioUrl, linkedinProfileUrl, and githubProfileUrl if available.

Return only the structured JSON output. Do not add any fields that are not present in the document.`,
});

const parseCvPdfFlow = ai.defineFlow(
  {
    name: 'parseCvPdfFlow',
    inputSchema: ParseCvPdfInputSchema,
    outputSchema: ParseCvPdfOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
