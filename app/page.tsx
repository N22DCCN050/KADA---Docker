import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="glass-panel p-8 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <h1 className="text-3xl font-extrabold tracking-tight mb-2">
          Welcome to <span className="gradient-text">KADA Docker Platform</span>
        </h1>
        <p className="text-slate-400 max-w-2xl text-base mb-6">
          System micro-stack: Next.js 14 (App Router) + PostgreSQL (Prisma ORM) + Redis Cache + MinIO S3 Object Storage, fully containerized with Docker & Docker Compose.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/users"
            className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-600 font-semibold text-white transition-all shadow-lg shadow-sky-500/25 text-sm"
          >
            Manage Users &rarr;
          </Link>
          <Link
            href="/documents"
            className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-semibold text-slate-200 border border-slate-700 transition-all text-sm"
          >
            Manage Documents &rarr;
          </Link>
          <a
            href="/api/health"
            target="_blank"
            className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 font-semibold text-emerald-400 border border-slate-700 transition-all text-sm flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Check Health API
          </a>
        </div>
      </div>

      {/* Stack Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel p-5 space-y-2">
          <div className="text-xs font-semibold text-sky-400 uppercase tracking-wider">Frontend & API</div>
          <div className="text-xl font-bold text-slate-100">Next.js 14</div>
          <p className="text-xs text-slate-400">App Router, Route Handlers & Standalone Docker output</p>
        </div>
        <div className="glass-panel p-5 space-y-2">
          <div className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Database</div>
          <div className="text-xl font-bold text-slate-100">PostgreSQL 16</div>
          <p className="text-xs text-slate-400">Prisma ORM for typesafe schema & relational queries</p>
        </div>
        <div className="glass-panel p-5 space-y-2">
          <div className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Cache Layer</div>
          <div className="text-xl font-bold text-slate-100">Redis 7</div>
          <p className="text-xs text-slate-400">In-memory caching for Users & Documents API performance</p>
        </div>
        <div className="glass-panel p-5 space-y-2">
          <div className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Object Storage</div>
          <div className="text-xl font-bold text-slate-100">MinIO S3</div>
          <p className="text-xs text-slate-400">S3-compatible bucket storage for document upload & download</p>
        </div>
      </div>
    </div>
  );
}
