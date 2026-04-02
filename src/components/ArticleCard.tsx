import Link from 'next/link';
import { FinalArticle } from '@/lib/types';

interface ArticleCardProps {
  article: FinalArticle;
  isLead?: boolean;
}

export default function ArticleCard({ article, isLead = false }: ArticleCardProps) {
  const publishDate = new Date(article.publishedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  });

  if (isLead) {
    return (
      <Link href={`/article/${article.id}`} className="group block focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all">
        <article className="border border-[var(--border)] p-8 h-full bg-white hover:shadow-lg transition-transform hover:-translate-y-1">
          <div className="text-[var(--accent)] font-semibold text-xs tracking-wider uppercase mb-3">
            {article.tags[0] || article.topic}
          </div>
          <h2 className="font-serif font-bold text-4xl leading-tight mb-4 group-hover:text-[var(--accent)] transition-colors text-balance">
            {article.headline}
          </h2>
          <p className="font-serif text-[var(--text-secondary)] text-lg mb-6 leading-relaxed">
            {article.subheadline}
          </p>
          <div className="text-xs font-sans text-gray-400 uppercase tracking-widest mt-auto">
            Published {publishDate}
          </div>
        </article>
      </Link>
    );
  }

  // Secondary grid article
  return (
    <Link href={`/article/${article.id}`} className="group block focus:outline-none focus:ring-2 focus:ring-[var(--accent)] transition-all h-full">
      <article className="border border-[var(--border)] p-6 h-full bg-white flex flex-col hover:shadow-md transition-transform hover:-translate-y-1">
        <div className="text-[var(--accent)] font-semibold text-xs tracking-wider uppercase mb-2">
          {article.tags[0] || article.topic}
        </div>
        <h3 className="font-serif font-bold text-xl leading-tight mb-3 group-hover:text-[var(--accent)] transition-colors flex-1">
          {article.headline}
        </h3>
        <div className="text-xs font-sans text-gray-400 mt-4">
          {publishDate}
        </div>
      </article>
    </Link>
  );
}
