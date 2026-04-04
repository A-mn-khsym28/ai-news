export interface RawNewsEvent {
  id: string;
  title: string;
  description: string;
  url: string;
  urlToImage: string | null;
  source: string;
  publishedAt: string;
  topic: string;
}

export interface FactSheet {
  headline: string;
  keyFacts: string[];
  backgroundContext: string;
  missingContext: string[];
  notableActors: string[];
}

export interface ArticleBrief {
  angle: string;
  hook: string;
  recommendedStructure: 'inverted_pyramid' | 'narrative' | 'analytical';
  toneGuidance: string;
  wordCountTarget: number;
}

export interface DraftArticle {
  headline: string;
  body: string;
}

export interface FinalArticle {
  id: string;
  headline: string;
  subheadline: string;
  body: string;
  tags: string[];
  digest: string[];
  publishedAt: string;
  source: string;
  topic: string;
}
