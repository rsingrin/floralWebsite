import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { requireEnv } from './env.js';

let client: SupabaseClient | undefined;

/**
 * Service-role client. Bypasses RLS — only ever use it on the server.
 */
export function supabaseAdmin(): SupabaseClient {
  client ??= createClient(requireEnv('SUPABASE_URL'), requireEnv('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/**
 * Verifies the caller's Supabase access token (sent as `Authorization: Bearer <jwt>`)
 * and confirms they are listed in public.admin_users. Returns the user id or null.
 */
export async function requireAdmin(request: Request): Promise<string | null> {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;

  const db = supabaseAdmin();
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;

  const { data: admin } = await db
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();

  return admin ? data.user.id : null;
}
