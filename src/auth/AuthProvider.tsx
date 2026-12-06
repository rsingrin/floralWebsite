import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthState>({ session: null, isAdmin: false, loading: true });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    session: null,
    isAdmin: false,
    loading: isSupabaseConfigured,
  });

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const resolve = async (session: Session | null) => {
      if (!session) return setState({ session: null, isAdmin: false, loading: false });
      const { data } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();
      setState({ session, isAdmin: Boolean(data), loading: false });
    };

    // Fires once with the current session, then on every sign-in/out.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer to avoid calling Supabase inside its own auth callback.
      setTimeout(() => void resolve(session), 0);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

// oxlint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext);
