// services/auth.ts
import { supabase } from '../lib/supabase';

export const loginWithEmail = async (email: string, password: string) => {
  return supabase.auth.signInWithPassword({ email, password });
};

export const logout = async () => {
  await supabase.auth.signOut();
};
