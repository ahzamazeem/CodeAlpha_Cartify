import { useState } from 'react';

export default function CatalogImage({ src, fallbackSrc, alt = '', className = '', ...props }) {
  const [failed, setFailed] = useState([]);
  const source = [src, fallbackSrc].find(url => url && !failed.includes(url));
  return source ? <img className={className} src={source} alt={alt} {...props} onError={() => setFailed(current => [...current, source])} /> :
    <span className={`catalog-image-empty ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined}><span className="material-symbols-outlined" aria-hidden="true">inventory_2</span><span>Image coming soon</span></span>;
}
