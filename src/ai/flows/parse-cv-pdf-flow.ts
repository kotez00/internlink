'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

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

const ParseCvPdfInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF file of a student's CV or resume, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ParseCvPdfInput = z.infer<typeof ParseCvPdfInputSchema>;

const ParseCvPdfOutputSchema = z.object({
    firstName: z.string().optional().describe("The student's first name."),
    lastName: z.string().optional().describe("The student's last name."),
    headline: z.string().optional().describe("A professional headline for the student."),
    summary: z.string().optional().describe("A professional summary or 'About Me' section."),
    skills: z.array(z.string()).optional().describe("A list of skills extracted from the CV."),
    education: z.array(EducationSchema).optional().describe("A list of educational experiences."),
    experience: z.array(ExperienceSchema).optional().describe("A list of work or project experiences."),
    location: z.string().optional().describe("The student's city and country."),
    contactNumber: z.string().optional().describe("The student's phone number."),
    portfolioUrl: z.string().optional().describe("A URL to a personal portfolio."),
    linkedinProfileUrl: z.string().optional().describe("A URL to a LinkedIn profile."),
    githubProfileUrl: z.string().optional().describe("A URL to a GitHub profile."),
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
  prompt: `You are an expert HR data extraction agent. Your task is to analyze the provided CV/resume PDF and extract the relevant information into a structured JSON format.

Analyze the following document:
{{media url=pdfDataUri}}

Extract the following details:
- Personal Details: Extract firstName, lastName, headline, and summary.
- Skills: Extract a list of technical and soft skills.
- Education: Extract an array of educational experiences. For each, include institutionName, degree, fieldOfStudy, startDate, and endDate.
- Experience: Extract an array of work/project experiences. For each, include title, companyName, location, startDate, endDate, and description.
- Contact Details: Extract location, contactNumber, portfolioUrl, linkedinProfileUrl, and githubProfileUrl if available.

**CRITICAL RULES:**
1.  **Omit Empty Fields:** If a field or value (like 'summary' or 'endDate') is not found in the document, you MUST omit the key entirely from the JSON output. Do NOT include keys with empty strings, null, or undefined values.
2.  **Date Formatting:** Format all dates as YYYY-MM-DD. If a full date is not available, use the first day of the month (e.g., YYYY-MM-01). If a date is ambiguous or missing, omit the date field.
3.  **URL Formatting:** For all URLs (portfolio, LinkedIn, GitHub), ensure they are complete and start with 'https://'. If the protocol is missing, add it.

Return only the structured JSON output.`,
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
