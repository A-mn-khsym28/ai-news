'use client';

import { useState } from 'react';
import { FinalArticle } from '@/lib/types';

interface EmitProps {
  onSuccess: (article: FinalArticle) => void;
}

export default function PipelineStatus({ onSuccess }: EmitProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/generate', { method: 'POST' });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      onSuccess(data.article);
    } catch (err: any) {
      setError(err.message || 'Pipeline failed to generate an article.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-4">
      {error && <span className="text-red-600 text-sm">{error}</span>}
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="px-6 py-2 bg-[var(--surface-dark)] text-white text-sm font-semibold uppercase tracking-widest hover:bg-gray-800 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Generating Live Dispatch...' : 'Generate Live Dispatch'}
      </button>
    </div>
  );
}
