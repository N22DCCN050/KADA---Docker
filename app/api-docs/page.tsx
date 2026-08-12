'use client';

import { useEffect, useRef } from 'react';

export default function SwaggerDocsPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Swagger UI CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/swagger-ui-dist@5/swagger-ui.css';
    document.head.appendChild(link);

    // Load Swagger UI Bundle JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js';
    script.async = true;
    script.onload = () => {
      if (window && (window as any).SwaggerUIBundle && containerRef.current) {
        (window as any).SwaggerUIBundle({
          url: '/api/docs/spec',
          domNode: containerRef.current,
          deepLinking: true,
          presets: [
            (window as any).SwaggerUIBundle.presets.apis,
            (window as any).SwaggerUIBundle.SwaggerUIStandalonePreset,
          ],
          layout: 'BaseLayout',
        });
      }
    };
    document.body.appendChild(script);

    return () => {
      document.head.removeChild(link);
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="glass-panel p-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Swagger API Documentation</h1>
          <p className="text-slate-400 text-sm">Interactive OpenAPI 3.0 specification & testing sandbox for KADA System.</p>
        </div>
        <a
          href="/api/docs/spec"
          target="_blank"
          className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 font-medium text-white text-xs transition-all shadow-md shadow-sky-500/20"
        >
          View Raw JSON Spec
        </a>
      </div>

      <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 shadow-xl overflow-hidden min-h-[600px]">
        <div ref={containerRef} className="swagger-dark-theme" />
      </div>
    </div>
  );
}
