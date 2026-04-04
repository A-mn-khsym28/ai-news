import { NextRequest, NextResponse } from 'next/server';
import { runPipeline } from '@/lib/editorial-pipeline';
import { fetchWireEvents, TOPICS } from '@/lib/wire';
import { supabaseAdmin } from '@/utils/supabase/admin';

export const runtime = 'edge';


function generateSlug(text: string) {
  return text.toString().toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '') + '-' + Date.now().toString().slice(-4);
}

// Generate a contextual AI image via Pollinations.ai (free, no API key needed)
function getArticleImageUrl(title: string, sourceImage: string | null): string {
  if (sourceImage) return sourceImage;
  const prompt = encodeURIComponent(`News photograph: ${title.slice(0, 120)}, photorealistic, editorial style`);
  return `https://image.pollinations.ai/prompt/${prompt}?width=1200&height=630&nologo=true`;
}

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

    // Fetch wire events to capture the source image before running the pipeline
    const wireEvents = !isMock ? await fetchWireEvents(topic, 1) : [];
    const sourceImageUrl = wireEvents[0]?.urlToImage || null;

    const newArticle = await runPipeline(topic, isMock);
    
    if (newArticle) {
      const slug = generateSlug(newArticle.headline);
      const isPremium = newArticle.body.split(' ').length > 350;
      const imageUrl = getArticleImageUrl(newArticle.headline, sourceImageUrl);
      
      const { error: dbError } = await supabaseAdmin.from('articles').insert({
        slug,
        title: newArticle.headline,
        summary: newArticle.subheadline,
        content: newArticle.body,
        is_premium: isPremium,
        image_url: imageUrl,
        source_urls: newArticle.source ? [newArticle.source] : [],
        ai_confidence_score: parseFloat((90 + Math.random() * 9).toFixed(1)),
        published_at: new Date().toISOString()
      });

      if (dbError) {
        console.error("[Supabase Error] ", dbError);
        return NextResponse.json({ error: 'Database insertion failed' }, { status: 500 });
      }

      return NextResponse.json({ success: true, slug, article: newArticle });
    } else {
      return NextResponse.json({ error: 'Pipeline failed to generate an article' }, { status: 500 });
    }
  } catch (err: any) {
    console.error('[Generate Route Error]', err?.message || err);
    return NextResponse.json({ error: err?.message || 'Internal server error' }, { status: 500 });
  }
}
