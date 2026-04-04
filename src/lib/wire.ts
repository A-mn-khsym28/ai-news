import { RawNewsEvent } from './types';

// The standard topics we query NewsAPI.org for
export const TOPICS = [
  'artificial intelligence',
  'geopolitics',
  'economy markets',
  'climate environment',
  'technology',
  'global health',
  'science innovation',
];

interface NewsAPIArticle {
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  source: { name: string };
  publishedAt: string;
}

export async function fetchWireEvents(topic: string, maxItems: number = 2): Promise<RawNewsEvent[]> {
  const apiKey = process.env.NEWSAPI_KEY;
  if (!apiKey) {
    throw new Error('NEWSAPI_KEY environment variable is not set.');
  }

  const encodedTopic = encodeURIComponent(topic);
  const url = `https://newsapi.org/v2/everything?q=${encodedTopic}&sortBy=publishedAt&pageSize=${maxItems}&language=en&apiKey=${apiKey}`;

  const res = await fetch(url, { next: { revalidate: 0 } });

  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`NewsAPI request failed: ${res.status} ${errorBody}`);
  }

  const data = await res.json();

  if (data.status !== 'ok' || !data.articles?.length) {
    throw new Error(`NewsAPI returned no articles for topic: "${topic}". Status: ${data.status}`);
  }

  return data.articles.slice(0, maxItems).map((item: NewsAPIArticle) => ({
    id: item.url || String(Math.random()),
    title: item.title || 'Untitled',
    description: item.description || '',
    url: item.url || '',
    urlToImage: item.urlToImage || null,
    source: item.source?.name || 'NewsAPI',
    publishedAt: item.publishedAt || new Date().toISOString(),
    topic,
  }));
}
