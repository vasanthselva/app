import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from '../lib/supabase';

// ---------------- AUTH USER ----------------
const getUserId = async (): Promise<string> => {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw new Error('User not authenticated');
  }
  return data.user.id;
};

const key = async (name: string) => {
  const uid = await getUserId();
  return `${uid}_${name}`;
};

// ---------------- SAFE STORAGE ----------------
const getItem = async <T>(name: string): Promise<T[]> => {
  const raw = await AsyncStorage.getItem(await key(name));
  return raw ? JSON.parse(raw) : [];
};

const setItem = async (name: string, data: any[]) => {
  await AsyncStorage.setItem(await key(name), JSON.stringify(data));
};

// ---------------- SYNC ----------------
export const syncAndBackup = async () => {
  const net = await NetInfo.fetch();
  if (!net.isConnected) return;

  const uid = await getUserId();
  const tables = ['customers', 'orders', 'history', 'villages'];

  for (const table of tables) {
    const local = await getItem<any>(table);

    // -------- PUSH LOCAL → CLOUD --------
    for (const row of local.filter(r => !r.synced)) {
      await supabase.from(table).upsert({
        ...row,
        user_id: uid, // 🔐 REQUIRED FOR RLS
      });
      row.synced = true;
    }

    await setItem(table, local);

    // -------- PULL CLOUD → LOCAL --------
    const { data, error } = await supabase.from(table).select('*');

    if (error) {
      console.log(`❌ Sync error (${table}):`, error.message);
      continue;
    }

    if (data) {
      await setItem(
        table,
        data.map(d => ({ ...d, synced: true }))
      );
    }
  }

  console.log('✅ Cloud sync done for user:', uid);
};
