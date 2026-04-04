import { createClient } from '@/utils/supabase/server';
import ArticleCard from '@/components/ArticleCard';
import PipelineStatus from '@/components/PipelineStatus';

export const revalidate = 0; // Force dynamic rendering so layout doesn't stale cache the articles

export default async function Home() {
  const supabase = await createClient();
  const { data: articles, error } = await supabase
    .from('articles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Supabase fetching error: ", error);
  }

  const safeArticles = articles || [];
  const [lead, ...secondary] = safeArticles;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end border-b-[3px] border-gray-900 pb-5 gap-4">
        <div>
          <h1 className="font-serif font-black text-4xl md:text-5xl uppercase tracking-tight text-gray-900 mb-2">
            The Live Dispatch
          </h1>
          <p className="text-gray-500 font-sans tracking-wide">
            Autonomous, rigorous, real-time reporting directly from the source.
          </p>
        </div>
        <PipelineStatus />
      </div>

      {!lead ? (
        <div className="flex flex-col items-center justify-center py-28 px-6 text-center">
          {/* Pulsing animation ring */}
          <div className="relative mb-8">
            <div className="absolute inset-0 rounded-full bg-blue-100 animate-ping opacity-50 scale-150" />
            <div className="relative w-20 h-20 rounded-full bg-blue-50 border-2 border-blue-100 flex items-center justify-center">
              <svg className="w-9 h-9 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 12h6" />
              </svg>
            </div>
          </div>
          <h2 className="font-serif font-bold text-2xl text-gray-800 mb-3">The newsroom is standing by</h2>
          <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-8">
            Your AI editorial team is ready. Hit the button above to dispatch the AI reporter — it will scan live news sources, research the story, and publish a full article in seconds.
          </p>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" />
            AI Reporter Online · NewsAPI Connected · Supabase Ready
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
          {/* Lead Story Zone */}
          <div className={`${secondary.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
            <ArticleCard article={lead} isLead={true} />
          </div>

          {/* Secondary Stories Sidebar */}
          {secondary.length > 0 && (
            <div className="lg:col-span-4 flex flex-col gap-6">
              {secondary.slice(0, 3).map((article: any) => (
                <div key={article.id} className="flex-1 min-h-[220px]">
                  <ArticleCard article={article} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Grid Zone for rest of articles */}
      {secondary.length > 3 && (
        <div className="mt-16">
          <h2 className="font-sans font-bold text-xl uppercase tracking-wider border-b-2 border-gray-100 pb-4 mb-8 text-gray-800">
            More Reporting
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {secondary.slice(3).map((article: any) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
