// lib/supabase.ts
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  Constants.expoConfig?.extra?.expoPublic?.supabaseUrl;

const supabaseAnonKey =
  Constants.expoConfig?.extra?.expoPublic?.supabaseAnonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('❌ Supabase env vars missing. Check app.json');
}

const SecureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) =>
    SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: SecureStoreAdapter,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
