import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitizes an HTML string or user text input to prevent XSS (Cross-Site Scripting) attacks.
 * Safe for both client-side and server-side rendering.
 */
export function sanitizeHtml(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'span'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
  });
}

/**
 * Strips all HTML tags entirely, leaving pure plain text.
 */
export function sanitizePlainText(dirty: string): string {
  if (!dirty || typeof dirty !== 'string') return '';
  return DOMPurify.sanitize(dirty, { ALLOWED_TAGS: [] }).trim();
}

export const sanitizeText = sanitizePlainText;
