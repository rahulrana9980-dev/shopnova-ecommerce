import { useState } from 'react';

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="#f1f5f9"/><rect x="135" y="120" width="130" height="110" rx="16" fill="#cbd5e1"/><circle cx="175" cy="158" r="14" fill="#94a3b8"/><path d="M148 215 L188 175 L215 200 L232 184 L252 215 Z" fill="#64748b"/><text x="200" y="275" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#64748b">Product Image</text></svg>`
  );

export default function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);

  return (
    <img
      src={!src || failed ? FALLBACK_SVG : src}
      alt={alt || 'Product'}
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
