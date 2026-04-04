import { generateObject } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { z } from 'zod';
import { DraftArticle, FactSheet, FinalArticle, RawNewsEvent } from './types';

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

const finalSchema = z.object({
  headline: z.string().describe("A powerful, factual, serious masthead headline."),
  subheadline: z.string().describe("A 1-2 sentence compelling summary directly under the headline."),
  body: z.string().describe("The entire, polished, tightened AP-style article text."),
  tags: z.array(z.string()).describe("3 to 5 categorical tags for the story."),
  digest: z.array(z.string()).describe("Exactly 3 bullet points summarizing the most critical takeaways for the Brief Digest feature.")
});

export async function copyEdit(draft: DraftArticle, factSheet: FactSheet, event: RawNewsEvent): Promise<FinalArticle> {
  const prompt = `
You are the Managing Editor and Final Copy Editor of a serious, high-end global newsroom.
Your job is to take a reporter's draft, tighten the prose, eliminate any remaining AI-sounding fluff or clichés, ensure professional tone, and finalize the layout.

Here is the draft:
Headline: ${draft.headline}
Body:
${draft.body}

Verify against the original key facts to ensure accuracy: ${factSheet.keyFacts.join(' | ')}

Tasks:
1. Polish the headline and create a strong subheadline.
2. Edit the body text rigorously. It must read like it belongs in The New York Times or WSJ.
3. Extract exactly 3 critical bullet points for the "Brief Digest" feature (the TL;DR at the top).
4. Assign 3-5 tags.
  `;

  const { object } = await generateObject({
    model: groq('meta-llama/llama-4-scout-17b-16e-instruct'),
    schema: finalSchema,
    prompt: prompt,
    temperature: 0.3,
  });

  return {
    id: `article-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    headline: object.headline,
    subheadline: object.subheadline,
    body: object.body,
    tags: object.tags,
    digest: object.digest,
    publishedAt: new Date().toISOString(),
    source: event.source,
    topic: event.topic,
  };
}
