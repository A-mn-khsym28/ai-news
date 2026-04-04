import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';

export const runtime = 'edge';

const PRICE_IDR = 75000;
const PLAN_NAME = 'The Dispatch Premium — Monthly';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.redirect(new URL('/login', req.url));
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('email, full_name')
      .eq('id', user.id)
      .single();

    const email = profile?.email || user.email || '';
    const name = profile?.full_name || email;
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    // Call Xendit REST API directly (works on Edge runtime)
    const xenditRes = await fetch('https://api.xendit.co/v2/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${btoa(process.env.XENDIT_SECRET_KEY + ':')}`,
      },
      body: JSON.stringify({
        external_id: `sub_${user.id}_${Date.now()}`,
        amount: PRICE_IDR,
        payer_email: email,
        description: PLAN_NAME,
        currency: 'IDR',
        success_redirect_url: `${baseUrl}/pricing?success=true`,
        failure_redirect_url: `${baseUrl}/pricing?canceled=true`,
        customer: {
          given_names: name,
          email,
        },
        items: [{
          name: PLAN_NAME,
          quantity: 1,
          price: PRICE_IDR,
          category: 'Digital Subscription',
        }],
        metadata: { userId: user.id },
      }),
    });

    if (!xenditRes.ok) {
      const err = await xenditRes.text();
      console.error('[Xendit] Invoice creation failed:', err);
      return NextResponse.redirect(new URL('/pricing?canceled=true', req.url));
    }

    const invoice = await xenditRes.json();
    return NextResponse.redirect(invoice.invoice_url);
  } catch (err: any) {
    console.error('[Xendit Invoice Error]', err);
    return NextResponse.redirect(new URL('/pricing?canceled=true', req.url));
  }
}
