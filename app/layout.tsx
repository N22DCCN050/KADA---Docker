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
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col">
        <header className="border-b border-slate-200 bg-white/90 backdrop-blur sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-sky-500/20">
                K
              </div>
              <span className="font-bold text-lg tracking-tight gradient-text">
                KADA Docker System
              </span>
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link href="/" className="text-slate-600 hover:text-sky-600 transition-colors">
                Dashboard
              </Link>
              <Link href="/users" className="text-slate-600 hover:text-sky-600 transition-colors">
                Users
              </Link>
              <Link href="/documents" className="text-slate-600 hover:text-sky-600 transition-colors">
                Documents
              </Link>
              <Link href="/api-docs" className="text-emerald-600 hover:text-emerald-700 font-semibold transition-colors flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Swagger Docs
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 bg-white">
          KADA DevOps Platform &copy; 2026 — Built with Next.js, Postgres, Redis, MinIO & Docker
        </footer>
      </body>
    </html>
  );
}
