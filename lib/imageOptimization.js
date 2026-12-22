/**
 * Responsive ImageKit delivery helpers.
 * ImageKit performs resizing/format negotiation at its CDN edge. Other image
 * hosts are returned unchanged and can continue using the Next.js optimizer.
 */
export function isImageKitUrl(src) {
  return typeof src === 'string' && /^https?:\/\//i.test(src) && src.includes('ik.imagekit.io/');
}

export function getImageKitUrl(src, width, quality = 80) {
  if (!isImageKitUrl(src) || !width) return src;

  const [base, query = ''] = src.split('?');
  const params = new URLSearchParams(query);
  const current = (params.get('tr') || '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    // Replace size/quality/format hints for the current display slot.
    .filter((part) => !/^(w-|q-|f-|dpr-)/i.test(part));

  current.push(`w-${Math.round(width)}`, `q-${Math.max(1, Math.min(100, quality))}`, 'f-auto', 'dpr-auto');
  params.set('tr', current.join(','));
  return `${base}?${params.toString()}`;
}

export function imageKitLoader({ src, width, quality }) {
  return getImageKitUrl(src, width, quality || 80);
}

export function getImageKitSrcSet(src, widths = [320, 480, 640, 960, 1280], quality = 80) {
  if (!isImageKitUrl(src)) return undefined;
  return widths
    .map((width) => `${getImageKitUrl(src, width, quality)} ${width}w`)
    .join(', ');
}
