import { NextRequest, NextResponse } from 'next/server';
import { runPipeline } from '@/lib/editorial-pipeline';
import { addArticleToStore } from '@/lib/store';
import { TOPICS } from '@/lib/wire';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('x-pipeline-secret');
    if (authHeader !== process.env.PIPELINE_SECRET && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const topic = body.topic || TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const isMock = process.env.MOCK_MODE === 'true';

    console.log(`[API Generate] Triggering pipeline for topic: ${topic}`);

    const newArticle = await runPipeline(topic, isMock);
    
    if (newArticle) {
      addArticleToStore(newArticle);
      return NextResponse.json({ success: true, article: newArticle });
    } else {
      return NextResponse.json({ error: 'Pipeline failed to generate an article' }, { status: 500 });
    }
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
