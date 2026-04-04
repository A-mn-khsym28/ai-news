export const runtime = 'edge';

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="font-serif font-black text-6xl text-gray-900 mb-4">404</h1>
      <p className="text-gray-500 text-lg mb-8">This page could not be found.</p>
      <a
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors"
      >
        ← Back to Front Page
      </a>
    </div>
  );
}
