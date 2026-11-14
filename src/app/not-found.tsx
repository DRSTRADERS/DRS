import Link from 'next/link';
import { Home, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-xl">
        <div className="inline-block px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 font-bold text-xs uppercase tracking-widest mb-4">
          404 Error
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-stone-600">
          The page or product you are looking for may have been moved, renamed, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium shadow-md hover:bg-stone-800 transition-all"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
          <Link
            href="/clothes"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-stone-100 text-stone-700 text-sm font-medium hover:bg-stone-200 transition-all border border-stone-200"
          >
            <ShoppingBag className="w-4 h-4" />
            Explore Store
          </Link>
        </div>
      </div>
    </div>
  );
}
