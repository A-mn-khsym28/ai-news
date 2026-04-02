import { FinalArticle } from './types';

/**
 * Utility to sync generated articles to the Virlo API.
 * Currently toggled off by default via VIRLO_ENABLED env var.
 * 
 * Documentation suggests hitting POST https://virlo.ai/for-developers
 */
export async function syncToVirlo(article: FinalArticle): Promise<boolean> {
  const isEnabled = process.env.VIRLO_ENABLED === 'true';
  const apiKey = process.env.VIRLO_API_KEY;

  if (!isEnabled) {
    console.log('[Virlo API] Integration disabled. Skipping sync.');
    return true; // Return true so it doesn't fail the pipeline
  }

  if (!apiKey) {
    console.error('[Virlo API] Enabled but VIRLO_API_KEY is missing.');
    return false;
  }

  try {
    const response = await fetch('https://virlo.ai/for-developers/api/v1/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        externalId: article.id,
        title: article.headline,
        content: article.body,
        tags: article.tags,
        metadata: {
          syncedAt: new Date().toISOString(),
          source: 'The Dispatch Autonomous AI'
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Virlo API] Failed to sync. Status: ${response.status}. Msg: ${errorText}`);
      return false;
    }

    console.log(`[Virlo API] Successfully synced article ${article.id}`);
    return true;
  } catch (err) {
    console.error('[Virlo API] Network or unexpected error during sync:', err);
    return false;
  }
}
