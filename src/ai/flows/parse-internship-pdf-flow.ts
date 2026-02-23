
'use server';
/**
 * @fileOverview A Genkit flow for parsing an internship or attachment posting from a PDF.
 *
 * - parseInternshipPdf - A function that extracts internship or attachment details from a PDF file.
 * - ParseInternshipPdfInput - The input type for the parseInternshipPdf function.
 * - ParseInternshipPdfOutput - The return type for the parseInternshipPdf function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ParseInternshipPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF file of an internship or attachment posting, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ParseInternshipPdfInput = z.infer<typeof ParseInternshipPdfInputSchema>;

const ParseInternshipPdfOutputSchema = z.object({
    title: z.string().describe("The title of the internship position."),
    employmentType: z.enum(['Full-time', 'Part-time', 'Contract', 'Internship', 'Attachment']).describe("The type of employment."),
    description: z.string().describe("A comprehensive description of the internship."),
    responsibilities: z.array(z.string()).optional().describe("A list of key duties and tasks."),
    requirements: z.array(z.string()).describe("A list of specific qualifications and skills required."),
    requiredSkills: z.array(z.string()).optional().describe("A list of key skills required for this internship."),
    location: z.string().describe("The location where the internship will take place."),
    startDate: z.string().optional().describe("The start date of the internship in ISO 8601 format (YYYY-MM-DD)."),
    endDate: z.string().optional().describe("The end date of the internship in ISO 8601 format (YYYY-MM-DD)."),
    isPaid: z.boolean().describe("Whether the internship is a paid position."),
    compensation: z.string().optional().describe("Information about the compensation structure if it's a paid internship."),
    applicationDeadline: z.string().describe("The final date for submitting applications in ISO 8601 format (YYYY-MM-DD). If no year is specified, assume the current year."),
});
export type ParseInternshipPdfOutput = z.infer<typeof ParseInternshipPdfOutputSchema>;


export async function parseInternshipPdf(
  input: ParseInternshipPdfInput
): Promise<ParseInternshipPdfOutput> {
  return parseInternshipPdfFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseInternshipPdfPrompt',
  input: { schema: ParseInternshipPdfInputSchema },
  output: { schema: ParseInternshipPdfOutputSchema },
  prompt: `You are an expert data extraction agent. Your task is to analyze the provided PDF document, which contains details about an internship or attachment opportunity, and extract the relevant information into a structured JSON format.

Analyze the following document:
{{media url=pdfDataUri}}

Extract the following details:
- title: The job title.
- employmentType: The type of employment (must be one of 'Full-time', 'Part-time', 'Contract', 'Internship', 'Attachment').
- description: The overall summary of the internship.
- responsibilities: A list of the key duties and tasks.
- requirements: The qualifications and prerequisites. This should be a list of strings.
- requiredSkills: A list of required skills (e.g., ["JavaScript", "Figma", "Project Management"]).
- location: The work location (e.g., "Remote", "New York, NY").
- startDate: The start date, formatted as an ISO 8601 string (YYYY-MM-DD).
- endDate: The end date, formatted as an ISO 8601 string (YYYY-MM-DD).
- isPaid: A boolean indicating if the internship is paid. Infer this from words like "paid", "unpaid", "stipend", or a specific salary/wage.
- compensation: If paid, specify the compensation details. Otherwise, leave it empty.
- applicationDeadline: The deadline for applications, formatted as an ISO 8601 string (YYYY-MM-DD). If the year is not mentioned, assume the current year. If no date is found, calculate a date 30 days from today.

Return only the structured JSON output.`,
});

const parseInternshipPdfFlow = ai.defineFlow(
  {
    name: 'parseInternshipPdfFlow',
    inputSchema: ParseInternshipPdfInputSchema,
    outputSchema: ParseInternshipPdfOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

    