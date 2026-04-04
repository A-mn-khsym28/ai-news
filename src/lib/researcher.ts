import { generateObject } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { z } from 'zod';

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });
import { RawNewsEvent, FactSheet } from './types';

export const factSheetSchema = z.object({
  headline: z.string(),
  keyFacts: z.array(z.string()).describe("List of strictly verified, objective facts from the event."),
  backgroundContext: z.string().describe("Contextual background information that explains the significance of the event."),
  missingContext: z.array(z.string()).describe("Questions or unknowns that need further investigation."),
  notableActors: z.array(z.string()).describe("People, companies, or organizations prominently involved.")
});

export async function generateFactSheet(event: RawNewsEvent): Promise<FactSheet> {
  const prompt = `
You are an investigative research assistant at a world-class newsroom (e.g., The New York Times, Reuters).
Your task is to analyze the raw news event below and extract a structured fact sheet.

Raw Event Details:
Title: ${event.title}
Source: ${event.source}
Date: ${event.publishedAt}
Content Snapshot:
${event.description}

Extract the facts purely, objectively, and comprehensively. Do not editorialize. 
Provide background context assuming the reader knows nothing about the history of the topic.
`;

  const { object } = await generateObject({
    model: groq('meta-llama/llama-4-scout-17b-16e-instruct'),
    schema: factSheetSchema,
    prompt: prompt,
    temperature: 0.2,
  });

  return object as FactSheet;
}
