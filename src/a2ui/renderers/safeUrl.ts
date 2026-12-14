const WEB_PROTOCOLS = new Set(['http:', 'https:']);
const PARSE_BASE = 'https://placeholder.invalid';

/**
 * A URL an agent supplied, if it is safe to put in a media element: relative paths and http(s) only, plus `data:image/`
 * when `allowDataImage` is set. Anything else (`javascript:`, `file:`, `data:text/html` ...) comes back null.
 */
export const safeUrl = (value: unknown, allowDataImage = false): string | null => {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const text = value.trim();
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(text))
    return text;
  try {
    const parsed = new URL(text, PARSE_BASE);
    return WEB_PROTOCOLS.has(parsed.protocol) ? text : null;
  } catch {
    return null;
  }
};
