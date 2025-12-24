// screens/order/OrderScreen.tsx - COMPLETE with Header Search
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Header from '../../components/header/header';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { OrderStackParamList } from '../../App';
import { getOrders, getTotals, deleteOrder, OrderRow } from '../../services/db';
import OrderCard from './ordercard';
import OrderTotals from './ordertotal'; // ✅ FIXED: Correct import

type NavigationProp = NativeStackNavigationProp<OrderStackParamList, 'Order'>;

interface OrderTotals {
  week: number;
  month: number;
}

const OrderScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<any>();

  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [search, setSearch] = useState('');
  const [totals, setTotals] = useState<OrderTotals>({ week: 0, month: 0 });
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | undefined>(undefined);
  const [fabScale] = useState(new Animated.Value(1));

  const customerId = route.params?.customerId as number | undefined;

  // AUTO CLEANUP: Delete orders older than 3 months
  const cleanupOldOrders = useCallback(async () => {
    try {
      const threeMonthsAgo = new Date();
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

      const allOrders = await getOrders();
      const oldOrders = allOrders.filter(order => {
        if (!order.createdAt) return false;
        const orderDate = new Date(order.createdAt);
        return orderDate < threeMonthsAgo;
      });

      if (oldOrders.length > 0) {
        console.log(
          `🧹 Auto-cleaning ${oldOrders.length} orders older than 3 months`
        );

        await Promise.all(
          oldOrders.map(order =>
            deleteOrder(order.id, order.customerId, order.amount)
          )
        );

        console.log('✅ Auto-cleanup completed');
      }
    } catch (e) {
      console.error('Auto-cleanup failed:', e);
    }
  }, []);

  const loadTotals = useCallback(async () => {
    try {
      const data = await getTotals();
      setTotals(data);
    } catch (e) {
      console.error('Failed to load totals:', e);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      let data = await getOrders(customerId);
      if (search.trim()) {
        const q = search.toLowerCase();
        data = data.filter(
          o =>
            o.title.toLowerCase().includes(q) ||
            (o.description ?? '').toLowerCase().includes(q)
        );
      }
      setOrders(data);
    } catch (e) {
      console.error('Failed to load orders:', e);
    } finally {
      setLoading(false);
    }
  }, [search, customerId]);

  // RUN CLEANUP ONCE DAILY
  useEffect(() => {
    const initApp = async () => {
      try {
        const today = new Date().toDateString();
        const lastCleanup = await AsyncStorage.getItem('lastOrderCleanup');

        if (lastCleanup !== today) {
          await cleanupOldOrders();
          await AsyncStorage.setItem('lastOrderCleanup', today);
        }
      } catch (e) {
        console.error('Cleanup check failed:', e);
      }

      await loadTotals();
    };

    initApp();
  }, [cleanupOldOrders, loadTotals]);

  useEffect(() => {
    loadOrders();
  }, [search, customerId, loadOrders]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
      loadTotals();
    }, [loadOrders, loadTotals])
  );

  const onDeleteOrder = useCallback(
    (order: OrderRow) => {
      Alert.alert(
        'Delete Order',
        `Are you sure you want to delete "${order.title}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteOrder(order.id, order.customerId, order.amount);
                setExpandedId(undefined);
                await loadOrders();
                await loadTotals();
              } catch (e) {
                console.error('Failed to delete order:', e);
                Alert.alert('Error', 'Failed to delete order');
              }
            },
          },
        ]
      );
    },
    [loadOrders, loadTotals]
  );

  const onEditOrder = useCallback(
    (order: OrderRow) => {
      navigation.navigate('AddOrder', {
        orderId: order.id,
        customerId: order.customerId,
        title: order.title,
        amount: order.amount,
        description: order.description ?? '',
      });
    },
    [navigation]
  );

  const openAddOrder = useCallback(() => {
    Animated.sequence([
      Animated.timing(fabScale, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(fabScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    navigation.navigate('AddOrder', { customerId });
  }, [navigation, customerId, fabScale]);

  const getOrderAgeStatus = useCallback((createdAt: string | null | undefined) => {
    if (!createdAt) return { status: 'unknown' as const };

    const orderDate = new Date(createdAt);
    const now = new Date();
    const monthsDiff =
      (now.getFullYear() - orderDate.getFullYear()) * 12 +
      (now.getMonth() - orderDate.getMonth());

    if (monthsDiff >= 3) return { status: 'expired' as const };
    if (monthsDiff >= 2.5) return { status: 'warning' as const };
    return { status: 'recent' as const };
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
  }, [orders]);

  const totalOrderAmount = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + o.amount, 0),
    [filteredOrders]
  );

  const toggleExpanded = useCallback((id: number) => {
    setExpandedId(prev => (prev === id ? undefined : id));
  }, []);

  const keyExtractor = useCallback((item: OrderRow) => item.id.toString(), []);

  const handleSearchChange = useCallback((text: string) => {
    setSearch(text);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearch('');
  }, []);

  return (
    <View style={styles.container}>
      {/* ✅ HEADER with Search */}
      <Header
        title="Orders"
        showSearch={true}
        searchValue={search}
        onSearchChange={handleSearchChange}
        onSearchClear={handleClearSearch}
      />

      {/* ✅ TOTALS SECTION */}
      <OrderTotals totals={totals} />

      {/* ✅ ORDERS LIST */}
      <View style={styles.listSection}>
        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>
            {filteredOrders.length} Order{filteredOrders.length !== 1 ? 's' : ''}
          </Text>
          {filteredOrders.length > 0 && (
            <Text style={styles.totalOrdersAmount}>
              {/* ✅ FIXED: Proper Indian number formatting */}
              Total: ₹{totalOrderAmount.toLocaleString('en-IN')}
            </Text>
          )}
        </View>

        <FlatList
          data={filteredOrders}
          keyExtractor={keyExtractor}
          renderItem={({ item }) => (
            <OrderCard
              item={item}
              isExpanded={expandedId === item.id}
              ageStatus={getOrderAgeStatus(item.createdAt).status}
              onToggle={() => toggleExpanded(item.id)}
              onEdit={() => onEditOrder(item)}
              onDelete={() => onDeleteOrder(item)}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={loadOrders}
              tintColor="#4CAF50"
            />
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          scrollEnabled={true}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="document-outline" size={64} color="#dee2e6" />
              <Text style={styles.emptyText}>No orders found</Text>
              <Text style={styles.emptySubtext}>
                {search ? 'Try adjusting your search' : 'Create your first order'}
              </Text>
            </View>
          }
        />
      </View>

      {/* ✅ NEW ORDER FAB */}
      <Animated.View
        style={[
          styles.newOrderFab,
          { transform: [{ scale: fabScale }] },
        ]}
      >
        <TouchableOpacity
          style={styles.fabButton}
          onPress={openAddOrder}
          activeOpacity={0.85}
          accessibilityLabel="Create new order"
          accessibilityRole="button"
          accessibilityHint="Opens form to create a new order"
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.fabLabel}>New Order</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  listSection: {
    flex: 1,
    paddingHorizontal: 16,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    color: '#212529',
    fontSize: 16,
    fontWeight: '700',
  },
  totalOrdersAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#af4f4cff',
  },
  listContent: {
    paddingBottom: 120,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    color: '#212529',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 4,
  },
  emptySubtext: {
    color: '#6c757d',
    fontSize: 14,
    textAlign: 'center',
  },
  newOrderFab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    alignItems: 'center',
    gap: 8,
  },
  fabButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  fabLabel: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default OrderScreen;
