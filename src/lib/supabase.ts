import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured) {
  console.warn('Supabase env vars missing — copy .env.example to .env.local. Data features are disabled.');
}

// The anon key is safe in the browser; Row Level Security protects the data.
export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'missing-anon-key');

export const GALLERY_BUCKET = 'gallery';

export function galleryUrl(path: string): string {
  return supabase.storage.from(GALLERY_BUCKET).getPublicUrl(path).data.publicUrl;
}
