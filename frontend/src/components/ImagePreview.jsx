import { useEffect, useState } from 'react';
import CatalogImage from './CatalogImage';

export default function ImagePreview({ files, urls = [] }) {
  const [local, setLocal] = useState([]);
  useEffect(() => {
    const previews = files.map(file => URL.createObjectURL(file));
    setLocal(previews);
    return () => previews.forEach(url => URL.revokeObjectURL(url));
  }, [files]);
  const images = files.length ? local : urls.filter(Boolean);
  if (!images.length) return null;
  return <div className="aw-image-previews">{images.map((src, index) => <figure key={`${src}-${index}`}><CatalogImage src={src} alt={`Product photo ${index + 1}`} /><figcaption>{index === 0 ? 'Cover image' : `Photo ${index + 1}`}</figcaption></figure>)}</div>;
}
