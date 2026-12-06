import { useEffect, useState } from 'react';
import type { GalleryImage } from '../../shared/booking';
import { galleryUrl, isSupabaseConfigured, supabase } from '../lib/supabase';

export function Gallery() {
  const [images, setImages] = useState<GalleryImage[] | null>(isSupabaseConfigured ? null : []);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase
      .from('gallery_images')
      .select('*')
      .eq('published', true)
      .order('sort_order')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setImages((data as GalleryImage[]) ?? []);
      });
  }, []);

  return (
    <section className="container">
      <h1>Gallery</h1>
      {error && <p className="error">Couldn't load the gallery: {error}</p>}
      {images === null ? (
        <p className="muted">Loading…</p>
      ) : images.length === 0 ? (
        <p className="muted">No photos yet. Upload some from the admin dashboard.</p>
      ) : (
        <div className="gallery">
          {images.map((img) => (
            <figure key={img.id}>
              <img src={galleryUrl(img.storage_path)} alt={img.caption ?? 'Floral arrangement'} loading="lazy" />
              {img.caption && <figcaption>{img.caption}</figcaption>}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
