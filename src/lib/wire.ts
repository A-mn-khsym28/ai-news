import Parser from 'rss-parser';
import { RawNewsEvent } from './types';

const parser = new Parser();

// The standard topics we poll Google News for
export const TOPICS = [
  'technology AI',
  'global geopolitics',
  'global economy markets',
  'climate science environment',
  'public health global'
];

export async function fetchWireEvents(topic: string, maxItems: number = 2): Promise<RawNewsEvent[]> {
  try {
    const encodedTopic = encodeURIComponent(topic);
    // Google news RSS endpoint
    const feed = await parser.parseURL(`https://news.google.com/rss/search?q=${encodedTopic}&hl=en-US&gl=US&ceid=US:en`);
    
    return feed.items.slice(0, maxItems).map(item => ({
      id: item.guid || item.link || String(Math.random()),
      title: item.title || 'Untitled',
      description: item.contentSnippet || item.content || '',
      url: item.link || '',
      source: item.creator || 'Google News RSS',
      publishedAt: item.isoDate || new Date().toISOString(),
      topic,
    }));
  } catch (error) {
    console.error(`Failed to fetch RSS for topic: ${topic}`, error);
    return [];
  }
}
