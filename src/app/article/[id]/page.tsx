import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Header from '@/components/Header';
import BriefDigest from '@/components/BriefDigest';
import ChatPanel from '@/components/ChatPanel';
import { FinalArticle } from '@/lib/types';
import Link from 'next/link';
import { mockArticles } from '@/lib/mock-articles';

// For MVP, we fetch from the local GET endpoint
// In production, this would be a direct DB query
async function getArticle(id: string): Promise<FinalArticle | null> {
  const apiUrl = process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : 'http://localhost:3000';
    
  try {
    const res = await fetch(`${apiUrl}/api/articles`, { cache: 'no-store' });
    const articles: FinalArticle[] = await res.json();
    return articles.find(a => a.id === id) || null;
  } catch (e) {
    // Check mocks as fallback if API route fails during build
    return mockArticles.find(a => a.id === id) || null;
  }
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const article = await getArticle(params.id);
  if (!article) return { title: 'Not Found' };
  
  return {
    title: `${article.headline} | The Dispatch`,
    description: article.subheadline,
  };
}

export default async function ArticlePage({ params }: { params: { id: string } }) {
  const article = await getArticle(params.id);

  if (!article) {
    notFound();
  }

  const publishDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

  // Split body by paragraphs for clean rendering
  const paragraphs = article.body.split('\n\n').filter(p => p.trim() !== '');

  return (
    <article className="max-w-3xl mx-auto px-6 py-12 pb-32">
      <Link href="/" className="inline-block mb-12 text-sm font-sans font-semibold tracking-wider uppercase text-[var(--accent)] hover:underline">
        ← Back to Front Page
      </Link>

      <header className="mb-12 border-b-2 border-black pb-8">
        <div className="text-[var(--text-secondary)] font-semibold text-sm tracking-wider uppercase mb-4">
          {article.tags.join(' • ')}
        </div>
        <h1 className="font-serif font-black text-5xl leading-[1.1] mb-6 text-balance">
          {article.headline}
        </h1>
        <h2 className="font-serif text-[var(--text-secondary)] text-2xl leading-relaxed text-balance">
          {article.subheadline}
        </h2>
        
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6 text-sm font-sans text-gray-500 uppercase tracking-widest">
          <div>By The Dispatch Autonomous Desk</div>
          <div>Published {publishDate}</div>
        </div>
      </header>

      <div className="prose prose-lg prose-serif max-w-none text-[var(--text-primary)] relative">
        <BriefDigest digest={article.digest} />
        
        {/* Render paragraphs cleanly */}
        <div className="space-y-6 text-[18px] leading-[1.9] font-serif">
          {paragraphs.map((p, idx) => {
            // Drop cap for the first paragraph
            if (idx === 0) {
              return (
                <p key={idx}>
                  <span className="float-left text-7xl leading-none font-black mr-3 mt-1 text-[var(--surface-dark)]">
                    {p.charAt(0)}
                  </span>
                  {p.slice(1)}
                </p>
              );
            }
            return <p key={idx}>{p}</p>;
          })}
        </div>
      </div>

      <div className="mt-16 pt-8 border-t border-[var(--border)] italic text-sm text-[var(--text-secondary)] font-sans">
        Source Integration: {article.source} | Topic: {article.topic}
      </div>

      <ChatPanel articleId={article.id} articleText={article.body} />
    </article>
  );
}
