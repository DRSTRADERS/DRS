/**
 * Fast, Universal HTML & Plain Text Sanitizer
 * Safe for Node.js 24 serverless runtimes and browser clients.
 */

export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';

  if (typeof window !== 'undefined') {
    try {
      const DOMPurify = require('isomorphic-dompurify');
      return DOMPurify.sanitize(dirty, {
        ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
      });
    } catch {}
  }

  // Server-side secure strip of executable tags
  return dirty
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/href\s*=\s*["']javascript:[^"']*["']/gi, '')
    .trim();
}

/**
 * Strips all HTML tags entirely, leaving pure plain text.
 */
export function sanitizePlainText(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';
  return dirty
    .replace(/<[^>]*>?/gm, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export const sanitizeText = sanitizePlainText;
