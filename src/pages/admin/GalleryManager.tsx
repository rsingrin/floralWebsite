import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { GalleryImage } from '../../../shared/booking';
import { GALLERY_BUCKET, galleryUrl, supabase } from '../../lib/supabase';

const MAX_BYTES = 5 * 1024 * 1024; // keep uploads small: Supabase Free has 1 GB storage

const fetchImages = async () =>
  await supabase
    .from('gallery_images')
    .select('*')
    .order('sort_order')
    .order('created_at', { ascending: false });

export function GalleryManager() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    fetchImages().then(({ data, error }) => {
      if (error) setMsg(error.message);
      setImages((data as GalleryImage[]) ?? []);
    });
  }, []);

  useEffect(load, [load]);

  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const file = form.get('file');
    if (!(file instanceof File) || !file.size) return setMsg('Choose an image first.');
    if (file.size > MAX_BYTES) return setMsg('Please keep images under 5 MB (resize before uploading).');

    setBusy(true);
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from(GALLERY_BUCKET)
      .upload(path, file, { contentType: file.type, cacheControl: '31536000' });
    if (upErr) {
      setBusy(false);
      return setMsg(upErr.message);
    }
    const { error } = await supabase
      .from('gallery_images')
      .insert({ storage_path: path, caption: String(form.get('caption') ?? '') || null });
    setBusy(false);
    setMsg(error ? error.message : 'Uploaded.');
    formEl.reset();
    load();
  }

  async function togglePublished(img: GalleryImage) {
    await supabase.from('gallery_images').update({ published: !img.published }).eq('id', img.id);
    load();
  }

  async function remove(img: GalleryImage) {
    if (!confirm('Delete this photo permanently?')) return;
    await supabase.storage.from(GALLERY_BUCKET).remove([img.storage_path]);
    await supabase.from('gallery_images').delete().eq('id', img.id);
    load();
  }

  return (
    <>
      <h1>Gallery</h1>
      <form className="card form upload" onSubmit={upload}>
        <label className="field">Photo<input type="file" name="file" accept="image/*" required /></label>
        <label className="field">Caption<input name="caption" placeholder="Optional" /></label>
        <button className="btn btn-small" type="submit" disabled={busy}>{busy ? 'Uploading…' : 'Upload'}</button>
      </form>
      {msg && <p className="muted small" role="status">{msg}</p>}

      <div className="gallery admin-gallery">
        {images.map((img) => (
          <figure key={img.id} className={img.published ? undefined : 'unpublished'}>
            <img src={galleryUrl(img.storage_path)} alt={img.caption ?? ''} loading="lazy" />
            <figcaption>
              {img.caption ?? <span className="muted">No caption</span>}
              <span className="row">
                <button className="btn btn-small btn-ghost" onClick={() => togglePublished(img)}>
                  {img.published ? 'Hide' : 'Publish'}
                </button>
                <button className="btn btn-small btn-danger" onClick={() => remove(img)}>Delete</button>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
