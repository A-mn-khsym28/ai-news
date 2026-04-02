import { fetchWireEvents } from './wire';
import { generateFactSheet } from './researcher';
import { createBrief } from './deskEditor';
import { draftArticle } from './reporter';
import { copyEdit } from './copyEditor';
import { FinalArticle } from './types';
import { mockArticles } from './mock-articles';

export async function runPipeline(topic: string, isMockMode: boolean = false): Promise<FinalArticle | null> {
  console.log(`[Pipeline Start] Topic: ${topic} | Mock: ${isMockMode}`);
  
  if (isMockMode) {
    const mockMatch = mockArticles.find(a => a.topic.toLowerCase().includes(topic.toLowerCase()));
    return mockMatch || mockArticles[Math.floor(Math.random() * mockArticles.length)];
  }

  try {
    // 1. The Wire
    const wireEvents = await fetchWireEvents(topic, 1);
    const primaryEvent = wireEvents[0];
    if (!primaryEvent) {
      console.error("[Wire] No recent events found for topic.");
      return null;
    }
    console.log(`[Wire] Ingested event: ${primaryEvent.title}`);

    // 2. The Researcher
    const factSheet = await generateFactSheet(primaryEvent);
    console.log(`[Researcher] Completed factsheet. Facts: ${factSheet.keyFacts.length}`);

    // 3. The Desk Editor
    const brief = await createBrief(factSheet);
    console.log(`[DeskEditor] Adopted angle: ${brief.angle}`);

    // 4. The Reporter
    const draft = await draftArticle(factSheet, brief);
    console.log(`[Reporter] Completed draft (${draft.body.split(' ').length} words)`);

    // 5. The Copy Editor
    const finalArticle = await copyEdit(draft, factSheet, primaryEvent);
    console.log(`[CopyEditor] Article finalized: ${finalArticle.headline}`);

    return finalArticle;
  } catch (err) {
    console.error(`[Pipeline Error] Failed to generate article for ${topic}:`, err);
    throw err;
  }
}
