import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { getHistory, HistoryItem } from '../../services/db';
import SafeScreen from '../../components/layout/safescreen';

const HistoryScreen: React.FC = () => {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // ✅ FIXED: Allow BOTH given (+) and received (-)
  const setSafeItems = useCallback((data: HistoryItem[]) => {
    const safeData = data.filter(item =>
      item &&
      Number.isFinite(item.id) &&
      typeof item.customerName === 'string' &&
      typeof item.amount === 'number' &&
      Number.isFinite(item.amount) &&
      item.amount !== 0 &&              // allow + and -
      typeof item.createdAt === 'string'
    );

    console.log('📊 History loaded:', safeData.length, 'items');
    setItems(safeData);
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      setRefreshing(true);
      const data = await getHistory();
      setSafeItems(data);
    } catch (error) {
      console.error('❌ History load failed:', error);
      setItems([]);
    } finally {
      setRefreshing(false);
    }
  }, [setSafeItems]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const onRefresh = useCallback(() => {
    loadHistory();
  }, [loadHistory]);

  const renderItem = useCallback(({ item }: { item: HistoryItem }) => {
    if (!item?.id || !item.customerName) return null;

    const isAdd = item.type === 'ADD';
    const prettyType = isAdd ? 'Given' : 'Received';
    const sign = isAdd ? '+' : '-';
    const color = isAdd ? '#2196F3' : '#4CAF50';

    return (
      <View style={styles.row}>
        <View style={styles.left}>
          <Text style={styles.name} numberOfLines={1}>
            {item.customerName}
            {item.villageName ? ` (${item.villageName})` : ''}
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {prettyType} • {new Date(item.createdAt).toLocaleDateString('en-IN')}
          </Text>
        </View>
        <Text style={[styles.amount, { color }]}>
          {sign}₹{Math.abs(item.amount).toFixed(0)}
        </Text>
      </View>
    );
  }, []);

  // ✅ FIXED: Stable key, no random()
  const keyExtractor = useCallback(
    (item: HistoryItem, index: number) =>
      Number.isFinite(item?.id)
        ? `history-${item.id}`
        : `history-index-${index}`,
    []
  );

  return (
    <SafeScreen title="Recent History">
      <View style={styles.container}>
        <FlatList
          data={items}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            refreshing ? null : (
              <View style={styles.emptyContainer}>
                <Text style={styles.empty}>No recent transactions</Text>
                <Text style={styles.emptySub}>Last 30 days</Text>
              </View>
            )
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </SafeScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
  },
  left: {
    flex: 1,
    paddingRight: 16,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 2,
  },
  sub: {
    fontSize: 14,
    color: '#6c757d',
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    minWidth: 80,
    textAlign: 'right',
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginHorizontal: -16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 60,
  },
  empty: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: '#adb5bd',
    textAlign: 'center',
  },
});

export default HistoryScreen;
