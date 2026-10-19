'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled route error caught in Next.js error boundary:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center bg-white dark:bg-surface-900 rounded-3xl p-8 border border-gray-100 dark:border-surface-800 shadow-luxury">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-brand-50 dark:bg-brand-950/40 border border-brand-200/60 dark:border-brand-800/40 flex items-center justify-center text-brand-600 dark:text-brand-400">
          <AlertCircle className="w-8 h-8" />
        </div>

        <span className="text-xs uppercase tracking-widest font-semibold text-brand-600 dark:text-brand-400">
          DRS Traders
        </span>
        <h2 className="mt-2 text-2xl font-serif font-bold text-gray-900 dark:text-white">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          We experienced an unexpected issue loading this page. Our system has logged the event.
        </p>

        {process.env.NODE_ENV === 'development' && error?.message && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-left text-xs text-red-700 dark:text-red-300 font-mono break-words">
            {error.message}
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-saree-primary text-white text-sm font-medium shadow-md hover:bg-opacity-95 transition-all focus:outline-none focus:ring-2 focus:ring-saree-primary focus:ring-offset-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gray-100 dark:bg-surface-800 text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-200 dark:hover:bg-surface-700 transition-all"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
