import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/utils/supabase/admin';

export const runtime = 'edge';


// Xendit sends a webhook-token header for verification
const XENDIT_WEBHOOK_TOKEN = process.env.XENDIT_WEBHOOK_TOKEN;

export async function POST(req: NextRequest) {
  try {
    // Verify the webhook token
    const callbackToken = req.headers.get('x-callback-token');
    if (XENDIT_WEBHOOK_TOKEN && callbackToken !== XENDIT_WEBHOOK_TOKEN) {
      console.error('[Xendit Webhook] Invalid webhook token');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    console.log('[Xendit Webhook] Event:', body.status, body.external_id);

    // Xendit Invoice paid event
    if (body.status === 'PAID' || body.status === 'SETTLED') {
      const userId = body.metadata?.userId;
      if (!userId) {
        console.error('[Xendit Webhook] No userId in metadata');
        return NextResponse.json({ error: 'No userId' }, { status: 400 });
      }

      // Update the user's subscription status in Supabase
      const { error } = await supabaseAdmin
        .from('profiles')
        .update({
          subscription_status: 'premium',
          // Store the Xendit invoice ID as reference
          stripe_subscription_id: body.id, // reusing this column for Xendit invoice ID
        })
        .eq('id', userId);

      if (error) {
        console.error('[Xendit Webhook] Supabase update error:', error);
        return NextResponse.json({ error: 'DB update failed' }, { status: 500 });
      }

      console.log(`[Xendit Webhook] ✅ Upgraded user ${userId} to premium`);
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('[Xendit Webhook Error]', err);
    return NextResponse.json({ error: 'Webhook handler error' }, { status: 500 });
  }
}
