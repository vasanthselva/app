import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../App';
import {
  getCustomerById,
  updateCustomer,
  getVillages,
  Customer,
  Village,
} from '../../services/db';

type Nav = NativeStackNavigationProp<HomeStackParamList>;

const EditCustomerScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<any>();
  const { id } = route.params;

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [phone, setPhone] = useState('');
  const [villageId, setVillageId] = useState<number | null>(null);
  const [villageName, setVillageName] = useState('');
  const [villages, setVillages] = useState<Village[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const c = getCustomerById(id);
        if (!c) {
          Alert.alert('Error', 'Customer not found');
          navigation.goBack();
          return;
        }
        setCustomer(c);
        setPhone(c.mobile || '');
        setVillageId(c.villageId ?? null);
        setVillageName(c.villageName || '');
        setVillages(getVillages());
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const save = async () => {
    if (!customer || !villageId || !villageName) return;

    if (phone && phone.length !== 10) {
      Alert.alert('Error', 'Phone must be 10 digits');
      return;
    }

    try {
      setSaving(true);
      updateCustomer(
        customer.id,
        customer.name,
        phone,
        villageId,
        villageName
      );
      Alert.alert('Success', 'Customer updated', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Name</Text>
      <Text style={styles.readonly}>{customer?.name}</Text>

      <Text style={styles.label}>Phone</Text>
      <TextInput
        value={phone}
        onChangeText={t => setPhone(t.replace(/\D/g, '').slice(0, 10))}
        keyboardType="phone-pad"
        style={styles.input}
      />

      <Text style={styles.label}>Village</Text>
      {villages.map(v => (
        <TouchableOpacity
          key={v.id}
          onPress={() => {
            setVillageId(v.id);
            setVillageName(v.name);
          }}
          style={[
            styles.village,
            villageId === v.id && styles.villageSelected,
          ]}
        >
          <Text>{v.name}</Text>
        </TouchableOpacity>
      ))}

      <TouchableOpacity
        style={styles.saveBtn}
        onPress={save}
        disabled={saving}
      >
        <Ionicons name="checkmark" size={20} color="#fff" />
        <Text style={styles.saveText}>Update</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  label: { marginTop: 16, fontWeight: '600' },
  readonly: {
    padding: 12,
    backgroundColor: '#eee',
    borderRadius: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
  },
  village: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginTop: 6,
  },
  villageSelected: { backgroundColor: '#c8f7c5' },
  saveBtn: {
    marginTop: 24,
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  saveText: { color: '#fff', marginLeft: 6, fontWeight: '700' },
});

export default EditCustomerScreen;
