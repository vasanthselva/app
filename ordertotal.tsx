// screens/order/ordertotal.tsx - FIXED FORMATTING
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency } from '../../services/db';

interface OrderTotalsProps {
  totals: { week: number; month: number };
}

const OrderTotals: React.FC<OrderTotalsProps> = ({ totals }) => (
  <View style={styles.totalsSection}>
    <Text style={styles.sectionTitle}>Over All</Text>
    <View style={styles.totalsRow}>
      <View style={[styles.totalCard, styles.totalCardWeek]}>
        <View style={styles.totalIconContainer}>
          <Ionicons name="calendar" size={24} color="#4CAF50" />
        </View>
        {/* ✅ FIXED: SAFE FORMATTING */}
        <Text style={styles.totalAmount}>{formatCurrency(totals.week)}</Text>
        <Text style={styles.totalLabel}>This Week</Text>
      </View>

      <View style={[styles.totalCard, styles.totalCardMonth]}>
        <View style={styles.totalIconContainer}>
          <Ionicons name="stats-chart" size={24} color="#2196F3" />
        </View>
        {/* ✅ FIXED: SAFE FORMATTING */}
        <Text style={styles.totalAmount}>{formatCurrency(totals.month)}</Text>
        <Text style={styles.totalLabel}>This Month</Text>
      </View>
    </View>

    <View style={styles.cleanupInfo}>
      <Ionicons name="time-outline" size={14} color="#6c757d" />
      <Text style={styles.cleanupText}>
        Orders automatically deleted after 3 months
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  totalsSection: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#fff',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  sectionTitle: {
    color: '#212529',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  totalsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  totalCard: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  totalCardWeek: {
    borderColor: '#d4edda',
    backgroundColor: 'rgba(76, 175, 80, 0.08)',
  },
  totalCardMonth: {
    borderColor: '#cfe2ff',
    backgroundColor: 'rgba(33, 150, 243, 0.08)',
  },
  totalIconContainer: {
    marginBottom: 8,
  },
  totalAmount: {
    color: '#212529',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 4,
  },
  totalLabel: {
    color: '#6c757d',
    fontSize: 12,
    fontWeight: '600',
  },
  cleanupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingHorizontal: 4,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  cleanupText: {
    color: '#6c757d',
    fontSize: 12,
    marginLeft: 8,
    fontWeight: '500',
  },
});

export default OrderTotals;
