import { streamText, createUIMessageStream, createUIMessageStreamResponse } from 'ai';
import { createGroq } from '@ai-sdk/groq';

export const runtime = 'edge';

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: Request) {
  const { messages, articleText } = await req.json();

  const isMock = process.env.MOCK_MODE === 'true';

  if (isMock) {
    const reader = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('In mock mode, the AI context assistant is disabled.'));
        controller.close();
      }
    });
    return new Response(reader, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const systemPrompt = `
You are a knowledgeable research assistant aiding a reader of the following news article.
Provide concise, factual answers based primarily on the provided text, but draw on historical context if necessary to help the reader understand the significance of the event.

Article Content:
${articleText}
`;

  const stream = createUIMessageStream({
    execute: async ({ writer }) => {
      const { fullStream } = streamText({
        model: groq('llama-3.3-70b-versatile'),
        system: systemPrompt,
        messages,
      });
      for await (const chunk of fullStream) {
        if (chunk.type === 'text-delta') {
          writer.write({ type: 'text-delta', id: '', delta: chunk.text });
        }
      }
    },
  });

  return createUIMessageStreamResponse({ stream });
}
