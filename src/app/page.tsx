'use client';

import { useState, useEffect } from 'react';
import ArticleCard from '@/components/ArticleCard';
import PipelineStatus from '@/components/PipelineStatus';
import { FinalArticle } from '@/lib/types';

export default function Home() {
  const [articles, setArticles] = useState<FinalArticle[]>([]);
  const [loading, setLoading] = useState(true);

  // Initial load
  useEffect(() => {
    fetch('/api/articles')
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        setLoading(false);
      });
  }, []);

  const handleNewArticle = (article: FinalArticle) => {
    setArticles(prev => [article, ...prev]);
  };

  if (loading) {
    return <div className="p-12 text-center font-serif text-gray-400">Loading the latest dispatches...</div>;
  }

  const [lead, ...secondary] = articles;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-12 flex justify-between items-end border-b-2 border-black pb-4">
        <h1 className="font-serif font-black text-2xl uppercase tracking-widest text-[var(--surface-dark)]">
          Top Stories
        </h1>
        <PipelineStatus onSuccess={handleNewArticle} />
      </div>

      {!lead ? (
        <div className="text-center font-serif text-gray-500 py-12">No dispatches available.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Lead Story Zone (Takes up 8 columns if there are secondary stories, otherwise full) */}
          <div className={`${secondary.length > 0 ? 'md:col-span-8' : 'col-span-12'}`}>
            <ArticleCard article={lead} isLead={true} />
          </div>

          {/* Secondary Stories Zone */}
          {secondary.length > 0 && (
            <div className="md:col-span-4 flex flex-col gap-6">
              {secondary.slice(0, 3).map(article => (
                <div key={article.id} className="flex-1 min-h-[200px]">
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
          <h2 className="font-sans font-semibold text-lg uppercase tracking-wider border-b border-[var(--border)] pb-4 mb-8">
            More Reporting
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {secondary.slice(3).map(article => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
