import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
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
    model: google('gemini-1.5-pro-latest'), // Use Pro for deep context extraction
    schema: factSheetSchema,
    prompt: prompt,
    temperature: 0.2, // Keep it factual and grounded
  });

  return object as FactSheet;
}
