// screens/order/ordercard.tsx - ALL ERRORS FIXED
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatCurrency, OrderRow } from '../../services/db'; // ✅ FIXED: Now exported

interface OrderCardProps {
  item: OrderRow;
  isExpanded: boolean;
  ageStatus: 'recent' | 'warning' | 'expired' | 'unknown';
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const OrderCard: React.FC<OrderCardProps> = ({
  item,
  isExpanded,
  ageStatus,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const getAgeColor = () => {
    switch (ageStatus) {
      case 'recent': return '#28a745';
      case 'warning': return '#ffc107';
      case 'expired': return '#dc3545';
      default: return '#6c757d';
    }
  };

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardHeader} onPress={onToggle} activeOpacity={0.9}>
        <View style={styles.leftContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="document-text-outline" size={20} color="#4CAF50" />
          </View>
          <View style={styles.textContent}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            {item.description && (
              <Text style={styles.description} numberOfLines={1}>
                {item.description}
              </Text>
            )}
          </View>
        </View>
        
        <View style={styles.rightContent}>
          {/* ✅ FIXED: SAFE AMOUNT */}
          <Text style={styles.amount}>{formatCurrency(item.amount)}</Text>
          
          <View style={styles.ageIndicator}>
            <View 
              style={[styles.ageDot, { backgroundColor: getAgeColor() }]}
            />
            <Ionicons 
              name="chevron-down" 
              size={16} 
              color="#6c757d"
              style={[
                styles.chevron,
                isExpanded && styles.chevronRotated // ✅ FIXED: No 'transition'
              ]}
            />
          </View>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.expandedContent}>
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.editButton} onPress={onEdit}>
              <Ionicons name="create-outline" size={18} color="#4CAF50" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
              <Ionicons name="trash-outline" size={18} color="#dc3545" />
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  leftContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  textContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 2,
  },
  description: {
    fontSize: 13,
    color: '#6c757d',
  },
  rightContent: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  amount: {
    fontSize: 18,
    fontWeight: '800',
    color: '#e21717ff',
    marginBottom: 4,
  },
  ageIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chevron: {
    // ✅ FIXED: Removed invalid 'transition' property
  },
  chevronRotated: {
    transform: [{ rotate: '-180deg' }],
  },
  expandedContent: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d4edda',
  },
  deleteButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f8d7da',
  },
  editButtonText: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButtonText: {
    color: '#dc3545',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default OrderCard;
