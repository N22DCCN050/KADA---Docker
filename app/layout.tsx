import './globals.css';
import Link from 'next/link';

export const metadata = {
  title: 'KADA Docker Next.js App',
  description: 'Fullstack Next.js + Postgres + Redis + MinIO Docker Application',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100 min-h-screen flex flex-col">
        <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center font-bold text-white shadow-lg shadow-sky-500/20">
                K
              </div>
              <span className="font-bold text-lg tracking-tight gradient-text">
                KADA Docker System
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link href="/" className="text-slate-300 hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/users" className="text-slate-300 hover:text-white transition-colors">
                Users
              </Link>
              <Link href="/documents" className="text-slate-300 hover:text-white transition-colors">
                Documents
              </Link>
              <Link href="/api-docs" className="text-emerald-400 hover:text-emerald-300 font-semibold transition-colors flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Swagger Docs
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
        <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
          KADA DevOps Platform &copy; 2026 — Built with Next.js, Postgres, Redis, MinIO & Docker
        </footer>
      </body>
    </html>
  );
}
