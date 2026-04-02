import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import { FactSheet, ArticleBrief } from './types';

const briefSchema = z.object({
  angle: z.string().describe("The core journalistic angle or thesis of the story."),
  hook: z.string().describe("The most compelling way to open the article to draw the reader in."),
  recommendedStructure: z.enum(['inverted_pyramid', 'narrative', 'analytical']),
  toneGuidance: z.string().describe("Instructions on tone (e.g., 'somber yet objective', 'fast-paced and urgent')."),
  wordCountTarget: z.number().describe("Recommended length between 400 and 600 words.")
});

export async function createBrief(factSheet: FactSheet): Promise<ArticleBrief> {
  const prompt = `
You are a senior desk editor at a premier global publication like The Financial Times or The Economist.
Review the following research fact sheet and determine the necessary journalistic framing for the story.

Fact Sheet:
- Headline Idea: ${factSheet.headline}
- Key Facts: ${factSheet.keyFacts.join('; ')}
- Context: ${factSheet.backgroundContext}
- Missing Elements: ${factSheet.missingContext.join('; ')}
- Actors: ${factSheet.notableActors.join(', ')}

Your job is NOT to write the article. Your job is to provide specific guidance (angle, tone, structure) for the final reporter to execute. Keep the approach serious, objective, and impactful. Avoid sensationalism.
`;

  const { object } = await generateObject({
    model: google('gemini-1.5-flash'), // Flash is great and fast for structured meta-decisions
    schema: briefSchema,
    prompt: prompt,
    temperature: 0.4,
  });

  return object as ArticleBrief;
}
