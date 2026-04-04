'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Newspaper, AlertTriangle, RefreshCw } from 'lucide-react';

type Status = 'idle' | 'loading' | 'error';

export default function PipelineStatus() {
  const [status, setStatus] = useState<Status>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleGenerate = async () => {
    setStatus('loading');
    setErrorMsg(null);
    try {
      const res = await fetch('/api/generate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        const msg = data?.error || 'Something went wrong on our end.';
        setErrorMsg(msg);
        setStatus('error');
        return;
      }
      setStatus('idle');
      router.refresh();
    } catch {
      setErrorMsg('Could not connect to the AI pipeline. Please try again.');
      setStatus('error');
    }
  };

  return (
    <div className="flex flex-col items-end gap-3">
      {status === 'error' && errorMsg && (
        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 max-w-xs text-right animate-fade-in">
          <AlertTriangle className="text-amber-500 mt-0.5 shrink-0" size={16} />
          <div>
            <p className="text-amber-800 text-xs font-semibold leading-tight">The AI reporter hit a snag</p>
            <p className="text-amber-600 text-xs mt-0.5 leading-relaxed">
              {errorMsg.includes('NewsAPI') || errorMsg.includes('fetch')
                ? 'Could not get a live news source right now. Check your API key or try again shortly.'
                : errorMsg.includes('NEWSAPI_KEY')
                ? 'News API key is missing. Add NEWSAPI_KEY to your .env.local file.'
                : 'The AI pipeline encountered an error. Please try again.'}
            </p>
          </div>
        </div>
      )}

      <button
        id="dispatch-ai-reporter-btn"
        onClick={handleGenerate}
        disabled={status === 'loading'}
        className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm active:scale-95 flex items-center justify-center min-w-[230px] gap-2
          ${status === 'error'
            ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-200'
            : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-200 disabled:opacity-60 disabled:cursor-not-allowed'
          }`}
      >
        {status === 'loading' ? (
          <>
            <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
            AI Reporter is writing...
          </>
        ) : status === 'error' ? (
          <>
            <RefreshCw size={16} />
            Try Again
          </>
        ) : (
          <>
            <Newspaper size={16} />
            Dispatch AI Reporter
          </>
        )}
      </button>
    </div>
  );
}
