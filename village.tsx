import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { HomeStackParamList } from '../../../App';
import { 
  getVillages, 
  addVillage,
  deleteVillage
} from '../../../services/db';
import SafeScreen from '../../layout/safescreen';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Village'>;
type Village = { id: number; name: string };

const VillageScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [name, setName] = useState('');
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // ✅ ULTRA SAFE: State validator helper
  const setSafeVillages = useCallback((data: any[]) => {
    const safeData = Array.isArray(data) 
      ? data
          .filter((v): v is Village => 
            v && 
            typeof v === 'object' &&
            Number.isFinite(v.id) && 
            typeof v.name === 'string' && 
            v.name.trim().length > 0
          )
          .map(v => ({
            id: Number(v.id),
            name: v.name.trim()
          }))
      : [];
    setVillages(safeData);
  }, []);

  const loadVillages = useCallback(async () => {
    setLoading(true);
    try {
      const villageData = await getVillages();
      
      // ✅ Triple validation layers
      const validVillages: Village[] = Array.isArray(villageData)
        ? villageData
            .filter((v): v is Village => 
              v && 
              typeof v === 'object' &&
              Number.isFinite(v.id) && 
              typeof v.name === 'string' && 
              v.name.trim().length > 0
            )
            .map(v => ({
              id: Number(v.id),
              name: v.name.trim()
            }))
        : [];
      
      console.log('🔍 Valid villages loaded:', validVillages.length, validVillages);
      setSafeVillages(validVillages); // ✅ Uses safe setter
    } catch (e) {
      console.error('Failed to load villages:', e);
      setSafeVillages([]); // ✅ Empty safe array
    } finally {
      setLoading(false);
    }
  }, [setSafeVillages]);

  useEffect(() => {
    loadVillages();
  }, [loadVillages]);

  const addVillageHandler = useCallback(async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Village name is required');
      return;
    }

    setSaving(true);
    try {
      const newVillageId = await addVillage(trimmed);
      console.log(`✅ Village added: "${trimmed}" (ID: ${newVillageId})`);
      setName('');
      Alert.alert(
        'Success', 
        `Village "${trimmed}" added!\n\n💾 Auto-saved locally + cloud backup`,
        [{ text: 'OK' }]
      );
      await loadVillages();
    } catch (error: any) {
      console.error('Failed to add village:', error);
      Alert.alert('Error', error.message || 'Village name must be unique.');
    } finally {
      setSaving(false);
    }
  }, [name, loadVillages]);

  const deleteVillageHandler = useCallback(async (id: number, villageName: string) => {
    Alert.alert(
      'Confirm Delete', 
      `Delete "${villageName}"?\n\n⚠️ Customers will lose village assignment.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive', 
          onPress: async () => {
            try {
              await deleteVillage(id);
              console.log(`✅ DELETED Village: "${villageName}" (ID: ${id})`);
              Alert.alert(
                'Success', 
                `"${villageName}" deleted!\n\n💾 Auto-backed up to cloud`,
                [{ text: 'OK' }]
              );
              await loadVillages();
            } catch (e) {
              console.error('Delete failed:', e);
              Alert.alert('Error', 'Failed to delete village.');
            }
          }
        },
      ]
    );
  }, [loadVillages]);

  const renderVillage = useCallback(({ item }: { item: Village }) => {
    // ✅ Emergency bailout if somehow undefined slips through
    if (!item || !Number.isFinite(item.id)) {
      console.warn('🚨 Invalid village item skipped:', item);
      return null;
    }

    return (
      <View style={styles.villageCard}>
        <View style={styles.villageInfo}>
          <Ionicons name="location-outline" size={20} color="#312c51" />
          <Text style={styles.villageLabel}>{item.name}</Text>
        </View>
        <TouchableOpacity 
          style={styles.villageDeleteBtn} 
          onPress={() => deleteVillageHandler(item.id, item.name)}
          activeOpacity={0.7}
        >
          <Ionicons name="trash-outline" size={18} color="#f3f0ec" />
          <Text style={styles.villageDeleteText}>delete</Text>
        </TouchableOpacity>
      </View>
    );
  }, [deleteVillageHandler]);

  // ✅ BULLETPROOF keyExtractor
  const keyExtractor = useCallback((item: Village) => {
    if (typeof item?.id === 'number' && !isNaN(item.id)) {
      return item.id.toString();
    }
    // Fallback: name + timestamp
    return `village-${(item?.name || 'unknown').replace(/[^a-zA-Z0-9]/g, '')}-${Date.now()}`;
  }, []);

  // ✅ FINAL data safety net
  const safeVillages = villages.filter(v => 
    v && Number.isFinite(v.id) && v.name?.trim()
  );

  return (
    <SafeScreen title="Manage Villages">
      <View style={styles.container}>
        <View style={styles.inner}>
          <View style={styles.card}>
            <Text style={styles.label}>
              Village Name <Text style={styles.required}>*</Text>
            </Text>
            <View style={[
              styles.inputWrapper, 
              name.trim() && styles.inputWrapperActive
            ]}>
              <Ionicons name="add-circle-outline" size={20} color="#32d37a" />
              <TextInput
                style={styles.input}
                placeholder="Enter new village name"
                placeholderTextColor="#312c51aa"
                value={name}
                onChangeText={setName}
                editable={!saving}
                maxLength={50}
              />
              {saving && (
                <ActivityIndicator size="small" color="#32d37a" style={styles.spinner} />
              )}
            </View>
            
            <TouchableOpacity 
              style={[
                styles.saveBtn, 
                (!name.trim() || saving) && styles.saveBtnDisabled
              ]} 
              onPress={addVillageHandler}
              disabled={!name.trim() || saving}
              activeOpacity={0.85}
            >
              {saving ? (
                <ActivityIndicator color="#4c4b74" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={18} color="#4c4b74" />
                  <Text style={styles.saveText}>Add Village</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <FlatList
            data={safeVillages}  // ✅ FINAL SAFETY NET
            keyExtractor={keyExtractor}
            renderItem={renderVillage}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshing={loading}
            onRefresh={loadVillages}
            ListEmptyComponent={
              loading ? null : (
                <View style={styles.emptyState}>
                  <Ionicons name="location-outline" size={48} color="#312c51aa" />
                  <Text style={styles.emptyText}>No villages yet</Text>
                  <Text style={styles.emptySubtext}>Add your first village above</Text>
                </View>
              )
            }
          />
        </View>
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#4c4b74' },
  inner: { flex: 1, paddingHorizontal: 12, paddingTop: 8 },
  card: {
    marginTop: 8, 
    borderRadius: 22, 
    borderWidth: 1, 
    borderColor: '#eee9e3ff',
    paddingHorizontal: 18, 
    paddingVertical: 20, 
    backgroundColor: '#eee9e3ff',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 4 }, 
    shadowOpacity: 0.1,
    shadowRadius: 8, 
    elevation: 4,
  },
  label: { color: '#312c51', fontSize: 15, marginBottom: 12, fontWeight: '600' },
  required: { color: '#e53935', fontWeight: '700' },
  inputWrapper: {
    flexDirection: 'row', 
    alignItems: 'center', 
    borderRadius: 14, 
    borderWidth: 2,
    borderColor: '#312c51aa', 
    paddingHorizontal: 14, 
    backgroundColor: '#eee9e3ff',
    height: 48, 
    marginBottom: 16,
  },
  inputWrapperActive: { borderColor: '#32d37a' },
  input: { flex: 1, color: '#312c51', fontSize: 16, paddingVertical: 12, fontWeight: '500' },
  spinner: { marginLeft: 8 },
  saveBtn: {
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: '#32d37a', 
    borderRadius: 22, 
    paddingHorizontal: 24, 
    paddingVertical: 12,
  },
  saveBtnDisabled: { backgroundColor: '#ccc' },
  saveText: { color: '#4c4b74', fontWeight: '700', fontSize: 15, marginLeft: 8 },
  list: { marginTop: 8 },
  listContent: { paddingBottom: 24 },
  villageCard: {
    backgroundColor: '#eee9e3ff', 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: '#f0ece8ff',
    paddingHorizontal: 18, 
    paddingVertical: 16, 
    marginBottom: 12,
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1,
    shadowRadius: 4, 
    elevation: 3,
  },
  villageInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  villageLabel: { color: '#312c51', fontSize: 16, marginLeft: 8, fontWeight: '600' },
  villageDeleteBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#e53935', 
    paddingHorizontal: 16, 
    paddingVertical: 8, 
    borderRadius: 18 
  },
  villageDeleteText: { 
    color: '#f3f0ecff', 
    fontSize: 13, 
    fontWeight: '600', 
    marginLeft: 4, 
    textTransform: 'lowercase' 
  },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyText: { color: '#312c51', fontSize: 18, fontWeight: '700', marginTop: 16, marginBottom: 4 },
  emptySubtext: { color: '#312c51aa', fontSize: 14, textAlign: 'center' },
});

export default VillageScreen;
