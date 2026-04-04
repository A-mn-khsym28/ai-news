import { generateText } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { FactSheet, ArticleBrief, DraftArticle } from './types';

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

export async function draftArticle(factSheet: FactSheet, brief: ArticleBrief): Promise<DraftArticle> {
  const systemPrompt = `
You are an award-winning senior correspondent for a top-tier news organization. 
You are writing a final report intended for publication.

CRITICAL DIRECTIVES:
- NO AI FLUFF: Never use phrases like "In conclusion," "It is important to note," "As the world watches..."
- TONE: Professional, neutral, strictly objective, AP-style journalism.
- STRUCTURE: Follow the editor's recommended structure: ${brief.recommendedStructure}.
- LENGTH: Write a complete, comprehensive article close to ${brief.wordCountTarget} words.
- CONTENT: Use the provided facts and background context seamlessly. 

Editor's Angle & Hook:
- Angle: ${brief.angle}
- Hook: ${brief.hook}
- Tone Guidance: ${brief.toneGuidance}

Fact Sheet Provided:
- Key Facts: ${factSheet.keyFacts.join(' | ')}
- Context: ${factSheet.backgroundContext}
- Notable Actors: ${factSheet.notableActors.join(', ')}

Write the final story. Do not include markdown formatting like "**Headline:**" in the text block, just write the article text. You will output the text and nothing else.
  `;

  const { text } = await generateText({
    model: groq('llama-3.3-70b-versatile'),
    prompt: systemPrompt,
    temperature: 0.6,
  });

  // Extract a sensible headline from the text or use the factsheet's
  const splitBody = text.trim().split('\n\n');
  const headline = factSheet.headline || splitBody[0]?.replace(/^#*\s*/, '') || "Breaking News Report";

  // Clean the body (remove the headline if the model put it at the top)
  let body = text.trim();
  if (body.startsWith(headline) || body.startsWith('#')) {
    body = splitBody.slice(1).join('\n\n');
  }

  return { headline, body };
}
