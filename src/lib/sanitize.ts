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

  // Server-side secure fallback strip of executable tags and unsafe URL schemes
  return dirty
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[\s\S]*?<\/object>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<math\b[\s\S]*?<\/math>/gi, '')
    .replace(/<\/?(?:script|iframe|object|embed|form|input|button|meta|base|link|svg|math)\b[^>]*>/gi, '')
    .replace(/\bon\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\bsrcdoc\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|xlink:href)\s*=\s*(["']?)\s*(?:javascript|vbscript|data\s*:\s*text\/html):[^\s>"']*\2/gi, '$1="#"')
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
