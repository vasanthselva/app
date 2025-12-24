// screens/home/homescreen.tsx - FIXED & STABLE
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/header/header';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../App';
import { getCustomers, Customer } from '../../services/db';
import CustomerCard from './CustomerCard';
import PaymentModal from './PaymentModal';
import AddAmountModal from './AddAmountModal';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [addAmountModalVisible, setAddAmountModalVisible] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  /* =========================
     SAFE CUSTOMER LOADER
  ========================= */

  const setSafeCustomers = useCallback((data: Customer[]) => {
    const safe = Array.isArray(data)
      ? data.filter(
          c =>
            c &&
            Number.isFinite(c.id) &&
            typeof c.name === 'string' &&
            c.name.trim()
        )
      : [];

    console.log('👥 Safe customers loaded:', safe.length);
    setCustomers(safe);
  }, []);

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCustomers(); // ✅ FIXED
      setSafeCustomers(data);
    } catch (error) {
      console.error('❌ Customers load failed:', error);
      setSafeCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [setSafeCustomers]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  /* =========================
     SEARCH FILTER
  ========================= */

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredCustomers(customers);
      return;
    }

    const q = searchQuery.toLowerCase();

    const filtered = customers.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.villageName?.toLowerCase().includes(q) ||
      String(c.id).includes(q)
    );

    setFilteredCustomers(filtered);
  }, [customers, searchQuery]);

  /* =========================
     TOTAL DUE (SAFE DEFAULT)
  ========================= */

  const totalToCollect = useMemo(() => {
    // Balance not implemented yet → keep stable
    return 0;
  }, []);

  /* =========================
     MODALS
  ========================= */

  const openPaymentModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setPaymentModalVisible(true);
  };

  const openAddAmountModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setAddAmountModalVisible(true);
  };

  const closePaymentModal = () => {
    setPaymentModalVisible(false);
    setSelectedCustomer(null);
  };

  const closeAddAmountModal = () => {
    setAddAmountModalVisible(false);
    setSelectedCustomer(null);
  };

  const handleModalSuccess = async () => {
    setSelectedCustomer(null);
    await loadCustomers();
  };

  /* =========================
     RENDER CUSTOMER
  ========================= */

  const renderCustomer = useCallback(
    ({ item }: { item: Customer }) => {
      if (!item?.id) return null;

      return (
        <CustomerCard
          customer={item}
          navigation={navigation}
          onRefresh={loadCustomers}
          onOpenPayment={openPaymentModal}
          onOpenAddAmount={openAddAmountModal}
        />
      );
    },
    [navigation, loadCustomers]
  );

  const keyExtractor = (item: Customer) =>
    Number.isFinite(item.id) ? item.id.toString() : `customer-${Math.random()}`;

  /* =========================
     UI
  ========================= */

  return (
    <View style={styles.container}>
      <Header
        title="Customers"
        showSearch
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchClear={() => setSearchQuery('')}
      />

      <Text style={styles.totalDueText}>
        Total due to collect: ₹{totalToCollect.toFixed(0)}
      </Text>

      <FlatList
        data={filteredCustomers}
        keyExtractor={keyExtractor}
        renderItem={renderCustomer}
        refreshing={loading}
        onRefresh={loadCustomers}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={64} color="#666" />
            <Text style={styles.emptyTitle}>
              {searchQuery ? 'No customers found' : 'No customers yet'}
            </Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery
                ? 'Try adjusting your search'
                : 'Create your first customer'}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('AddCustomer')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      <PaymentModal
        visible={paymentModalVisible}
        customer={selectedCustomer}
        onClose={closePaymentModal}
        onSuccess={handleModalSuccess}
      />

      <AddAmountModal
        visible={addAmountModalVisible}
        customer={selectedCustomer}
        onClose={closeAddAmountModal}
        onSuccess={handleModalSuccess}
      />
    </View>
  );
};

/* =========================
   STYLES
========================= */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  totalDueText: {
    fontSize: 15,
    fontWeight: '800',
    color: '#28a745',
    marginHorizontal: 24,
    marginVertical: 8,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#6c757d',
  },
});

export default HomeScreen;
