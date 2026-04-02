import { streamText } from 'ai';
import { google } from '@ai-sdk/google';

export async function POST(req: Request) {
  const { messages, articleId, articleText } = await req.json();

  const isMock = process.env.MOCK_MODE === 'true';

  if (isMock) {
    // Return a mocked stream since we don't assume API key presence
    const reader = new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode('In mock mode, the AI context assistant is disabled. Add an API key and disable mock mode to chat with the article context.'));
          controller.close();
        }
    });
    return new Response(reader, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  // Inject the article context into the system prompt
  const systemPrompt = `
You are a knowledgeable research assistant aiding a reader of the following news article.
Provide concise, factual answers based primarily on the provided text, but draw on historical context if necessary to help the reader understand the significance of the event.

Article Content:
${articleText}
`;

  const result = await streamText({
    model: google('gemini-1.5-flash'),
    system: systemPrompt,
    messages,
  });

  return result.toAIStreamResponse();
}
