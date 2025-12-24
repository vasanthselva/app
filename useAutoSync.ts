import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { syncAndBackup } from '../services/db';

export const useAutoSync = () => {
  const isSyncing = useRef(false);
  const lastSync = useRef(0);
  const SYNC_INTERVAL = 5 * 60 * 1000;

  const safeSync = async () => {
    const now = Date.now();

    if (isSyncing.current) {
      console.log('⚠️ Sync skipped: already running.');
      return;
    }

    if (now - lastSync.current < 10 * 1000) {
      console.log('⏳ Sync skipped: under 10 seconds.');
      return;
    }

    try {
      isSyncing.current = true;
      console.log('🔄 Safe sync running...');
      await syncAndBackup();
      lastSync.current = Date.now();
    } catch (err) {
      console.log('❌ Sync error:', err);
    } finally {
      isSyncing.current = false;
    }
  };

  useEffect(() => {
    console.log("🛠 AutoSync Hook Mounted");

    const interval = setInterval(() => {
      console.log("⏰ Interval sync");
      safeSync();
    }, SYNC_INTERVAL);

    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        console.log("📱 App active → sync");
        safeSync();
      }
    });

    const netInfoSub = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        console.log("🌐 Network connected → sync");
        safeSync();
      }
    });

    safeSync(); // Initial sync

    return () => {
      clearInterval(interval);
      appStateSub.remove();
      netInfoSub();
      console.log("🧹 AutoSync Cleanup");
    };
  }, []);
};
