import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' }, // Google avatars
      { protocol: 'https', hostname: '**.googleusercontent.com' },
      { protocol: 'https', hostname: 'image.pollinations.ai' },      // AI-generated fallback images
      { protocol: 'https', hostname: '**.cloudfront.net' },
      { protocol: 'http', hostname: '**' },
      { protocol: 'https', hostname: '**' },                          // Allow all news source images
    ]
  }
};

export default nextConfig;
