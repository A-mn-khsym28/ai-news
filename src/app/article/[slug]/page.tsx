import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { createClient } from '@/utils/supabase/server';
import { supabaseAdmin } from '@/utils/supabase/admin';
import BriefDigest from '@/components/BriefDigest';
import ChatPanel from '@/components/ChatPanel';
import AdBanner from '@/components/AdBanner';

export const runtime = 'edge';


async function getArticle(slug: string) {
  // Use admin client to always fetch article metadata (bypasses RLS)
  const { data, error } = await supabaseAdmin
    .from('articles')
    .select('*')
    .eq('slug', slug)
    .single();
  if (error || !data) return null;
  return data;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: 'Not Found' };
  return {
    title: `${article.title} | The Dispatch`,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      images: article.image_url ? [{ url: article.image_url }] : [],
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) notFound();

  // Get current user's subscription status
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let isPremiumUser = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single();
    isPremiumUser = profile?.subscription_status === 'premium';
  }

  // Determine if content should be paywalled
  const isPaywalled = article.is_premium && !isPremiumUser;
  const showAds = !isPremiumUser;

  const publishDate = new Date(article.published_at || article.created_at).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
  });

  const allParagraphs = (article.content as string).split('\n\n').filter((p: string) => p.trim() !== '');
  // Paywall kicks in after paragraph 2 (~150 words preview)
  const visibleParagraphs = isPaywalled ? allParagraphs.slice(0, 2) : allParagraphs;
  const digest: string[] = Array.isArray(article.digest) ? article.digest : [];

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 pb-32">
      {/* Back link */}
      <Link href="/" className="inline-flex items-center gap-2 mb-10 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">
        ← Back to Front Page
      </Link>

      {/* Hero Image */}
      {article.image_url && (
        <div className="relative w-full h-64 md:h-80 rounded-2xl overflow-hidden mb-10 shadow-lg">
          <Image
            src={article.image_url as string}
            alt={article.title as string}
            fill className="object-cover"
            priority unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      )}

      {/* Header */}
      <header className="mb-12 border-b-2 border-gray-900 pb-8">
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="text-blue-600 font-bold text-xs tracking-wider uppercase bg-blue-50 px-3 py-1 rounded-full">
            Live Dispatch
          </span>
          {article.is_premium && (
            <span className="text-indigo-700 font-bold text-xs bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 flex items-center gap-1">
              <Lock size={10} /> Premium
            </span>
          )}
          {article.ai_confidence_score && (
            <span className="text-green-700 text-xs bg-green-50 px-3 py-1 rounded-full border border-green-100 font-medium">
              {article.ai_confidence_score}% Fact Score
            </span>
          )}
        </div>

        <h1 className="font-serif font-black text-4xl md:text-5xl leading-[1.1] mb-5 text-gray-900 text-balance">
          {article.title}
        </h1>
        <h2 className="font-serif text-gray-600 text-xl md:text-2xl leading-relaxed text-balance">
          {article.summary}
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-between border-t border-gray-200 pt-6 text-xs font-sans text-gray-400 uppercase tracking-widest gap-3">
          <div className="font-semibold">By The Dispatch — Autonomous AI Desk</div>
          <div>Published {publishDate}</div>
        </div>
      </header>

      {/* Brief Digest */}
      {digest.length > 0 && !isPaywalled && <BriefDigest digest={digest} />}

      {/* Ad for free users — top of article */}
      {showAds && <AdBanner slot="article-top" />}

      {/* Article body */}
      <div className="space-y-6 text-[18px] leading-[1.9] font-serif text-gray-800">
        {visibleParagraphs.map((p: string, idx: number) => {
          if (idx === 0) {
            return (
              <p key={idx}>
                <span className="float-left text-7xl leading-none font-black mr-3 mt-1 text-gray-900">
                  {p.charAt(0)}
                </span>
                {p.slice(1)}
              </p>
            );
          }
          // Insert mid-article ad for free users after paragraph 3
          if (idx === 2 && showAds && !isPaywalled) {
            return (
              <div key={idx}>
                <p>{p}</p>
                <AdBanner slot="article-mid" />
              </div>
            );
          }
          return <p key={idx}>{p}</p>;
        })}
      </div>

      {/* Paywall Gate */}
      {isPaywalled && (
        <div className="relative mt-0">
          {/* Blur fade effect */}
          <div className="h-32 bg-gradient-to-b from-transparent to-white absolute -top-32 left-0 right-0 pointer-events-none" />

          {/* CTA Box */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 text-center shadow-2xl shadow-blue-100 mt-8">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock size={22} className="text-white" />
            </div>
            <h3 className="font-serif font-bold text-2xl text-white mb-2">
              This is a Premium Article
            </h3>
            <p className="text-blue-200 text-sm mb-6 max-w-sm mx-auto leading-relaxed">
              Subscribe to The Dispatch Premium for Rp 75.000/month and unlock unlimited access to all in-depth AI-researched articles, ad-free.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {user ? (
                <form action="/api/xendit/invoice" method="POST">
                  <button
                    type="submit"
                    className="bg-white text-blue-700 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg w-full sm:w-auto"
                  >
                    Unlock — Rp 75.000/mo
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  className="bg-white text-blue-700 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
                >
                  Sign in to Subscribe
                </Link>
              )}
              <Link
                href="/pricing"
                className="bg-white/10 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/20 transition-colors border border-white/20"
              >
                View Plans
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Source footer */}
      {!isPaywalled && (article.source_urls as string[])?.length > 0 && (
        <div className="mt-16 pt-8 border-t border-gray-100 text-sm text-gray-400 font-sans">
          <span className="font-semibold text-gray-500">Sources: </span>
          {(article.source_urls as string[]).map((url: string, i: number) => (
            <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline mr-3 break-all">
              {url}
            </a>
          ))}
        </div>
      )}

      {/* Ad — bottom of article for free users */}
      {showAds && !isPaywalled && <AdBanner slot="article-bottom" />}

      {/* AI Chat Assistant */}
      <ChatPanel articleId={article.slug} articleText={isPaywalled ? article.summary : article.content} />
    </article>
  );
}
