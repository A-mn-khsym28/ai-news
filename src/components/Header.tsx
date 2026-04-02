import Link from 'next/link';

export default function Header() {
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <header className="px-6 py-4 border-b border-[var(--border)] bg-[var(--surface-dark)] text-white">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <Link href="/" className="font-serif font-black text-3xl tracking-tight leading-none hover:text-gray-200 transition-colors">
          The Dispatch
        </Link>
        <div className="text-sm font-sans tracking-wide uppercase text-gray-400">
          {currentDate} • Independent Autonomous News
        </div>
      </div>
    </header>
  );
}
