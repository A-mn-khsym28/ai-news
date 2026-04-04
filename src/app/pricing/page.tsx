import { createClient } from '@/utils/supabase/server';
import Link from 'next/link';
import { Check, Zap, Shield, Star } from 'lucide-react';

export const runtime = 'edge';


export const metadata = {
  title: 'Go Premium | The Dispatch',
  description: 'Unlock unlimited access to premium AI-researched articles. Ad-free, unlimited reading.',
};

export default async function PricingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; canceled?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const params = await searchParams;

  let isPremium = false;
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single();
    isPremium = profile?.subscription_status === 'premium';
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Success / Cancel banners */}
      {params.success && (
        <div className="bg-green-600 text-white text-center py-4 px-6 font-semibold">
          🎉 Welcome to Premium! Your subscription is now active. Enjoy unlimited access.
        </div>
      )}
      {params.canceled && (
        <div className="bg-amber-500 text-white text-center py-4 px-6 font-semibold">
          Payment was canceled. You can try again anytime.
        </div>
      )}

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold mb-6">
            <Zap size={14} /> Premium Membership
          </div>
          <h1 className="font-serif font-black text-5xl md:text-6xl text-gray-900 mb-4">
            Read without limits.
          </h1>
          <p className="text-gray-500 text-xl max-w-2xl mx-auto leading-relaxed">
            The Dispatch uses AI to research, verify, and write news with a level of rigour no single journalist can match. Support the mission and unlock everything.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free Tier */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="font-bold text-2xl text-gray-900 mb-1">Free</h2>
              <p className="text-gray-500 text-sm">Start reading today</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-black text-gray-900">Rp 0</span>
              <span className="text-gray-400 ml-2">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                'Access to all free articles',
                'AI Context Assistant',
                'Breaking news feed',
              ].map((f) => (
                <li key={f} className="flex items-center gap-3 text-gray-600 text-sm">
                  <Check size={16} className="text-gray-400 shrink-0" />
                  {f}
                </li>
              ))}
              {[
                'Ad-supported reading',
                'Premium articles locked',
              ].map((f) => (
                <li key={f} className="flex items-center gap-3 text-gray-400 text-sm line-through">
                  <Check size={16} className="text-gray-300 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href="/"
              className="block w-full text-center py-3 px-6 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold hover:border-gray-300 transition-colors"
            >
              Continue Free
            </Link>
          </div>

          {/* Premium Tier */}
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-8 shadow-2xl shadow-blue-200 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
              <Star size={10} /> MOST POPULAR
            </div>
            <div className="mb-6">
              <h2 className="font-bold text-2xl text-white mb-1">Premium</h2>
              <p className="text-blue-200 text-sm">Unlimited, ad-free access</p>
            </div>
            <div className="mb-8">
              <span className="text-4xl font-black text-white">Rp 75.000</span>
              <span className="text-blue-300 ml-2">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {[
                'Everything in Free',
                'All premium articles unlocked',
                '100% ad-free reading',
                'Early access to new features',
                'Support independent AI journalism',
              ].map((f) => (
                <li key={f} className="flex items-center gap-3 text-white text-sm">
                  <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <Check size={12} className="text-white" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            {isPremium ? (
              <div className="w-full text-center py-3 px-6 rounded-xl bg-white/20 text-white font-semibold flex items-center justify-center gap-2">
                <Shield size={16} /> You&apos;re already Premium ✓
              </div>
            ) : user ? (
              <form action="/api/xendit/invoice" method="POST">
                <button
                  type="submit"
                  className="w-full py-3 px-6 rounded-xl bg-white text-blue-700 font-bold text-base hover:bg-blue-50 transition-colors shadow-lg"
                >
                  Subscribe — Rp 75.000/mo
                </button>
                <p className="text-blue-300 text-xs text-center mt-3 flex items-center justify-center gap-1">
                  <Shield size={10} /> Secure payment via Xendit · GoPay, OVO, Transfer Bank
                </p>
              </form>
            ) : (
              <Link
                href="/login"
                className="block w-full text-center py-3 px-6 rounded-xl bg-white text-blue-700 font-bold text-base hover:bg-blue-50 transition-colors shadow-lg"
              >
                Sign in to Subscribe
              </Link>
            )}
          </div>
        </div>

        {/* Payment methods */}
        <div className="text-center mt-12">
          <p className="text-gray-400 text-sm mb-4">Accepted payment methods</p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-gray-500">
            {['GoPay', 'OVO', 'DANA', 'ShopeePay', 'BCA Virtual Account', 'BRI Virtual Account', 'Mandiri', 'Visa / Mastercard'].map(m => (
              <span key={m} className="bg-gray-100 px-3 py-1.5 rounded-lg">{m}</span>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-2xl mx-auto">
          <h2 className="font-serif font-bold text-2xl text-gray-900 text-center mb-8">Questions</h2>
          <div className="space-y-6">
            {[
              { q: 'Can I cancel anytime?', a: 'Yes. Cancel from your account settings at any time. You keep premium access until the end of your billing period.' },
              { q: 'What makes an article "Premium"?', a: 'Our AI pipeline generates in-depth investigative articles with higher research depth. These are labeled Premium and require a subscription.' },
              { q: 'Is my payment secure?', a: 'All payments are processed by Xendit, Indonesia\'s leading payment gateway, with bank-grade encryption.' },
            ].map(({ q, a }) => (
              <div key={q} className="border-b border-gray-100 pb-6">
                <p className="font-semibold text-gray-900 mb-2">{q}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
