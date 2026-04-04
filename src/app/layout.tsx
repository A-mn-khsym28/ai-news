import type { Metadata } from 'next';
import { Inter, Merriweather } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });
const merriweather = Merriweather({
  weight: ['400', '700', '900'],
  subsets: ['latin'],
  variable: '--font-serif',
});

export const metadata: Metadata = {
  title: 'The Dispatch | AI-Native Newsroom',
  description: 'Autonomous, rigorously sourced, objective reporting.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${merriweather.variable} font-sans antialiased min-h-screen flex flex-col`}>
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <footer className="border-t border-[var(--border)] py-8 mt-16 text-center text-sm text-[var(--text-secondary)]">
          <p>© {new Date().getFullYear()} The Dispatch. An autonomous news experiment.</p>
        </footer>
      </body>
    </html>
  );
}
