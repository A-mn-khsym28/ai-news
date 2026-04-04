import Link from 'next/link';
import Image from 'next/image';
import { Lock } from 'lucide-react';

interface ArticleCardProps {
  article: any;
  isLead?: boolean;
}

export default function ArticleCard({ article, isLead = false }: ArticleCardProps) {
  const publishDate = new Date(article.published_at || article.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

  const ConfidenceBadge = () => (
    <div className="text-xs font-sans px-2 py-1 bg-green-50 text-green-700 rounded border border-green-100 flex items-center justify-center group-hover:bg-green-100 transition-colors self-start">
      {article.ai_confidence_score}% Fact Score
    </div>
  );

  const PremiumBadge = () => article.is_premium ? (
    <div className="text-xs font-sans px-2 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-100 flex items-center gap-1 self-start ml-2">
      <Lock size={12} /> Premium
    </div>
  ) : null;

  if (isLead) {
    return (
      <Link href={`/article/${article.slug}`} className="group block focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all rounded-xl h-full">
        <article className="border border-gray-200 h-full bg-white rounded-xl hover:shadow-xl transition-all hover:border-gray-300 flex flex-col overflow-hidden relative">
          {/* Hero image */}
          {article.image_url && (
            <div className="relative w-full h-56 overflow-hidden">
              <Image
                src={article.image_url}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                unoptimized
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
          )}
          <div className="p-8 flex flex-col flex-1">
            <div>
              <div className="flex items-center mb-4">
                <span className="text-blue-600 font-bold text-xs tracking-wider uppercase bg-blue-50 px-3 py-1 rounded-full">
                  Front Page
                </span>
                <PremiumBadge />
              </div>
              <h2 className="font-serif font-bold text-3xl leading-tight mb-4 group-hover:text-blue-600 transition-colors text-gray-900 text-balance">
                {article.title}
              </h2>
              <p className="font-serif text-gray-600 text-lg mb-6 leading-relaxed line-clamp-3">
                {article.summary}
              </p>
            </div>
            
            <div className="flex items-center justify-between border-t border-gray-100 pt-6 mt-auto">
              <div className="text-xs font-sans text-gray-400 font-medium tracking-wide">
                Published {publishDate}
              </div>
              {article.ai_confidence_score && <ConfidenceBadge />}
            </div>
          </div>
        </article>
      </Link>
    );
  }

  // Secondary grid article
  return (
    <Link href={`/article/${article.slug}`} className="group block focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all rounded-xl h-full">
      <article className="border border-gray-200 h-full bg-white rounded-xl flex flex-col hover:shadow-lg transition-all hover:-translate-y-1 hover:border-gray-300 overflow-hidden">
        {/* Thumbnail */}
        {article.image_url && (
          <div className="relative w-full h-36 overflow-hidden">
            <Image
              src={article.image_url}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              unoptimized
            />
          </div>
        )}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center mb-3">
            <span className="text-blue-600 font-bold text-[10px] tracking-wider uppercase">
              Dispatch Update
            </span>
            <PremiumBadge />
          </div>
          <h3 className="font-serif font-bold text-lg leading-tight mb-3 group-hover:text-blue-600 transition-colors text-gray-900 flex-1">
            {article.title}
          </h3>
          
          <div className="flex items-center justify-between mt-4">
            <div className="text-xs font-sans text-gray-400 font-medium">
              {publishDate}
            </div>
            {article.ai_confidence_score && <ConfidenceBadge />}
          </div>
        </div>
      </article>
    </Link>
  );
}
