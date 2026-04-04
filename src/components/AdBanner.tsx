'use client';

// AdSense placeholder — replace ca-pub-XXXXXXXXXXXXXXXXX with your real publisher ID
// once approved at https://adsense.google.com

interface AdBannerProps {
  slot?: string;
  format?: 'auto' | 'rectangle' | 'horizontal';
  className?: string;
}

export default function AdBanner({ slot = 'placeholder', format = 'auto', className = '' }: AdBannerProps) {
  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_PUB_ID;

  // If no publisher ID yet, show a tasteful placeholder
  if (!publisherId || publisherId === 'ca-pub-PLACEHOLDER') {
    return (
      <div className={`w-full flex items-center justify-center bg-gray-50 border border-dashed border-gray-200 rounded-xl text-gray-300 text-xs font-sans py-6 my-6 ${className}`}>
        <span>Advertisement</span>
      </div>
    );
  }

  return (
    <div className={`w-full my-6 ${className}`}>
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={publisherId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
