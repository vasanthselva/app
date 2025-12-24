import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../App';
import { getCustomers, deleteCustomer, Customer } from '../../services/db';

type Props = NativeStackScreenProps<HomeStackParamList, 'DeleteCustomer'>;

const DeleteCustomerScreen: React.FC<Props> = ({ navigation }) => {
  const [search, setSearch] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const loadCustomers = () => {
    setLoading(true);
    try {
      const data = getCustomers(search);
      setCustomers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(loadCustomers, [search]);

  return (
    <View style={styles.container}>
      <FlatList
        data={customers}
        keyExtractor={item => item.id.toString()}
        refreshing={loading}
        onRefresh={loadCustomers}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <TouchableOpacity
              onPress={() => {
                deleteCustomer(item.id);
                loadCustomers();
              }}
            >
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000', padding: 12 },
  card: {
    backgroundColor: '#111',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: { color: '#fff', fontSize: 16 },
  delete: { color: '#ff5252' },
});

export default DeleteCustomerScreen;
