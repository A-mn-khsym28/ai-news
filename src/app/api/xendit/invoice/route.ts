import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import Xendit from 'xendit-node';

const xenditClient = new Xendit({ secretKey: process.env.XENDIT_SECRET_KEY! });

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

    // Create a Xendit Invoice (hosted payment page)
    const { Invoice } = xenditClient;
    const invoice = await Invoice.createInvoice({
      data: {
        externalId: `sub_${user.id}_${Date.now()}`,
        amount: PRICE_IDR,
        payerEmail: email,
        description: PLAN_NAME,
        currency: 'IDR',
        successRedirectUrl: `${baseUrl}/pricing?success=true`,
        failureRedirectUrl: `${baseUrl}/pricing?canceled=true`,
        customer: {
          givenNames: name,
          email,
        },
        items: [{
          name: PLAN_NAME,
          quantity: 1,
          price: PRICE_IDR,
          category: 'Digital Subscription',
        }],
        // Store user ID in metadata so webhook can update their profile
        metadata: { userId: user.id },
      }
    });

    return NextResponse.redirect(invoice.invoiceUrl as string);
  } catch (err: any) {
    console.error('[Xendit Invoice Error]', err);
    return NextResponse.redirect(new URL('/pricing?canceled=true', req.url));
  }
}
