'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function RouteError({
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
      <div className="max-w-md w-full text-center bg-white rounded-3xl p-8 border border-stone-200 shadow-xl">
        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
          <AlertCircle className="w-8 h-8" />
        </div>

        <span className="text-xs uppercase tracking-widest font-semibold text-amber-700">
          DRS Traders
        </span>
        <h2 className="mt-2 text-2xl font-serif font-bold text-stone-900">
          Something went wrong
        </h2>
        <p className="mt-2 text-sm text-stone-600">
          We experienced an unexpected issue loading this page. Our system has logged the event.
        </p>

        {process.env.NODE_ENV === 'development' && error?.message && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl text-left text-xs text-red-700 font-mono break-words">
            {error.message}
          </div>
        )}

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-purple-900 text-white text-sm font-medium shadow-md hover:bg-purple-950 transition-all focus:outline-none focus:ring-2 focus:ring-purple-900 focus:ring-offset-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-stone-100 text-stone-700 text-sm font-medium hover:bg-stone-200 transition-all border border-stone-200"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
