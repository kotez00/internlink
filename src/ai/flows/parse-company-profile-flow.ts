'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ParseCompanyProfileInputSchema = z.object({
  pdfDataUri: z
    .string()
    .describe(
      "A PDF file of a company's profile or 'about us' page, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:application/pdf;base64,<encoded_data>'."
    ),
});
export type ParseCompanyProfileInput = z.infer<typeof ParseCompanyProfileInputSchema>;

const ParseCompanyProfileOutputSchema = z.object({
    companyName: z.string().optional().describe("The official name of the company."),
    industry: z.string().optional().describe("The industry the company operates in (e.g., 'Technology', 'Healthcare', 'Finance')."),
    companySize: z.string().optional().describe("The approximate size of the company (e.g., '11-50 employees')."),
    description: z.string().optional().describe("A detailed summary of the company, its mission, and culture."),
    missionStatement: z.string().optional().describe("The company's mission statement, if explicitly stated."),
    cultureDescription: z.string().optional().describe("A description of the company culture, work environment, and values."),
    websiteUrl: z.string().optional().describe("The official website URL of the company."),
    logoUrl: z.string().optional().describe("A URL to the company's logo image."),
    headquartersLocation: z.string().optional().describe("The primary headquarters location of the company."),
    contactEmail: z.string().optional().describe("A general public contact email for the company."),
    contactPhone: z.string().optional().describe("A general public contact phone number for the company."),
    foundedDate: z.string().optional().describe("The date or year the company was founded, in YYYY-MM-DD or YYYY format."),
});
export type ParseCompanyProfileOutput = z.infer<typeof ParseCompanyProfileOutputSchema>;


export async function parseCompanyProfile(
  input: ParseCompanyProfileInput
): Promise<ParseCompanyProfileOutput> {
  return parseCompanyProfileFlow(input);
}

const prompt = ai.definePrompt({
  name: 'parseCompanyProfilePrompt',
  input: { schema: ParseCompanyProfileInputSchema },
  output: { schema: ParseCompanyProfileOutputSchema },
  prompt: `You are an expert business data extraction agent. Your task is to analyze the provided company profile PDF and extract the relevant information into a structured JSON format.

Analyze the following document:
{{media url=pdfDataUri}}

Extract the following details:
- companyName: The company's official name.
- industry: The sector or industry the company belongs to.
- companySize: The number of employees.
- description: A detailed summary of what the company does.
- missionStatement: The company's mission or vision.
- cultureDescription: Information about the work environment and company culture.
- websiteUrl: The company's main website address.
- logoUrl: Any public URL for the company's logo found in the document.
- headquartersLocation: The city and state/country of the main office.
- contactEmail: A public-facing contact email address.
- contactPhone: A public-facing contact phone number.
- foundedDate: The year or date the company was founded.

**CRITICAL RULES:**
1.  **Omit Empty Fields:** If a field or value is not found in the document, you MUST omit the key entirely from the JSON output. Do NOT include keys with empty strings, null, or undefined values.
2.  **Date Formatting:** Format all dates as YYYY-MM-DD. If only a year is available, use YYYY-01-01.
3.  **URL Formatting:** For all URLs (website, logo), ensure they are complete and start with 'https://'. If the protocol is missing, add it.

Return only the structured JSON output.`,
});

const parseCompanyProfileFlow = ai.defineFlow(
  {
    name: 'parseCompanyProfileFlow',
    inputSchema: ParseCompanyProfileInputSchema,
    outputSchema: ParseCompanyProfileOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

    