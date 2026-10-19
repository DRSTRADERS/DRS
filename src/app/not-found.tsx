import Link from 'next/link';
import { Home, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center bg-white dark:bg-surface-900 rounded-3xl p-8 sm:p-10 border border-gray-100 dark:border-surface-800 shadow-luxury">
        <div className="inline-block px-4 py-1.5 rounded-full bg-gold-100 text-gold-700 dark:bg-gold-500/10 dark:text-gold-400 font-bold text-xs uppercase tracking-widest mb-4">
          404 Error
        </div>
        <h1 className="text-4xl font-serif font-bold text-gray-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
          The page or product you are looking for may have been moved, renamed, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-saree-primary text-white text-sm font-medium shadow-md hover:bg-opacity-90 transition-all"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/clothes"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-gray-100 dark:bg-surface-800 text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-200 dark:hover:bg-surface-700 transition-all"
          >
            <ShoppingBag className="w-4 h-4" />
            Explore Store
          </Link>
        </div>
      </div>
    </div>
  );
}
