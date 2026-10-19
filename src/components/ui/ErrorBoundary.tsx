'use client';

import React from 'react';
import { ErrorBoundary as ReactErrorBoundary, FallbackProps } from 'react-error-boundary';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorFallbackProps extends FallbackProps {
  title?: string;
  message?: string;
}

function DefaultErrorFallback({ error, resetErrorBoundary, title, message }: ErrorFallbackProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50/60 p-6 text-center backdrop-blur-sm dark:border-red-900/50 dark:bg-red-950/20">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
        {title || 'Component Error Occurred'}
      </h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
        {message || 'An unexpected error occurred while rendering this section.'}
      </p>
      {process.env.NODE_ENV === 'development' && (error as any)?.message && (
        <pre className="mt-3 overflow-x-auto rounded bg-red-100/80 p-2 text-left text-xs font-mono text-red-800 dark:bg-red-950/50 dark:text-red-300 max-w-lg mx-auto">
          {String((error as any).message)}
        </pre>
      )}
      <button
        onClick={resetErrorBoundary}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        <RefreshCw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}

interface AppErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  onReset?: () => void;
  onError?: (error: any, info: any) => void;
}

export function AppErrorBoundary({
  children,
  fallbackTitle,
  fallbackMessage,
  onReset,
  onError,
}: AppErrorBoundaryProps) {
  return (
    <ReactErrorBoundary
      fallbackRender={(props) => (
        <DefaultErrorFallback
          {...props}
          title={fallbackTitle}
          message={fallbackMessage}
        />
      )}
      onReset={onReset}
      onError={(error, info) => {
        console.error('[AppErrorBoundary caught error]:', error, info);
        onError?.(error, info);
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
}

export default AppErrorBoundary;
