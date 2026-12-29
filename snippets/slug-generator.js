/**
 * Turn any title into a clean URL slug.
 * Handles accents, punctuation, repeated spaces and empty input.
 *
 * Example:
 *   slugify('Hello World! 2026') // => 'hello-world-2026'
 *   slugify('Café & Bakery')     // => 'cafe-and-bakery'
 */
export function slugify(text, { maxLength = 80 } = {}) {
  if (typeof text !== 'string') return '';
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLength)
    .replace(/-+$/g, '');
  return slug;
}
