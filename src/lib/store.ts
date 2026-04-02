import { mockArticles } from './mock-articles';
import { FinalArticle } from './types';

export let IN_MEMORY_STORE: FinalArticle[] = [...mockArticles];

export function addArticleToStore(article: FinalArticle) {
  IN_MEMORY_STORE = [article, ...IN_MEMORY_STORE];
}
