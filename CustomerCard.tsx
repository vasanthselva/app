import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../../App';
import { deleteCustomer, Customer } from '../../services/db';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList>;

interface CustomerCardProps {
  customer: Customer;
  navigation: NavigationProp;
  onRefresh: () => Promise<void>;
  onOpenPayment: (customer: Customer) => void;
  onOpenAddAmount: (customer: Customer) => void;
}

const MIN_AMOUNT = 1;

const CustomerCard: React.FC<CustomerCardProps> = ({
  customer,
  navigation,
  onRefresh,
  onOpenPayment,
  onOpenAddAmount,
}) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [expandAnimation] = useState(new Animated.Value(0));

  const isExpanded = expandedId === customer.id;
  const dateLabel = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString()
    : '';
  const balance = customer.balance ?? 0;
  const hasDue = balance > 0;

  const toggleExpand = () => {
    if (isExpanded) {
      setExpandedId(null);
      Animated.timing(expandAnimation, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start();
    } else {
      setExpandedId(customer.id);
      Animated.timing(expandAnimation, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleDeleteCustomer = () => {
    Alert.alert(
      'Delete Customer',
      'Are you sure you want to delete this customer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCustomer(customer.id);
              if (expandedId === customer.id) setExpandedId(null);
              await onRefresh();
            } catch {
              Alert.alert('Error', 'Failed to delete customer');
            }
          },
        },
      ]
    );
  };

  const navigateToEditCustomer = () => {
    navigation.navigate('EditCustomer', { id: customer.id });
  };

  return (
    <View style={styles.fullContainer}>
      <TouchableOpacity
        activeOpacity={0.95}
        onPress={toggleExpand}
        style={styles.billCardContent}
      >
        <View style={styles.billTopRow}>
          <Text style={styles.billDate}>{dateLabel}</Text>
          <View
            style={[
              styles.billStatusContainer,
              hasDue
                ? styles.billStatusPendingContainer
                : styles.billStatusNoDueContainer,
            ]}
          >
            <Text
              style={[
                styles.billStatus,
                hasDue ? styles.billStatusPending : styles.billStatusNoDue,
              ]}
            >
              {hasDue ? 'Due' : 'Paid'}
            </Text>
          </View>
        </View>

        <View style={styles.billCustomerRow}>
          <View style={styles.customerInfo}>
            <Text style={styles.billCustomerName}>{customer.name}</Text>
            {customer.villageName && (
              <Text style={styles.billVillageName}>{customer.villageName}</Text>
            )}
          </View>
          <View style={styles.amountBadge}>
            <Text
              style={[
                styles.billAmountCompact,
                hasDue
                  ? styles.billAmountDue
                  : styles.billAmountPaid,
              ]}
            >
              ₹{balance.toFixed(0)}
            </Text>
          </View>
        </View>

        {customer.mobile && (
          <Text style={styles.billContact}>{customer.mobile}</Text>
        )}

        <View style={styles.expandIndicator}>
          <Text style={styles.expandText}>
            {isExpanded ? 'Click to collapse' : 'Click to expand'}
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color="#6c757d"
          />
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.expandedContent}>
          {balance >= MIN_AMOUNT && (
            <View style={styles.primaryPaymentContainer}>
              <TouchableOpacity
                style={styles.primaryPaymentBtn}
                onPress={() => onOpenPayment(customer)}
              >
                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                <Text style={styles.primaryPaymentText}>
                  Receive ₹{balance.toFixed(0)}
                </Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.primaryAddAmountContainer}>
            <TouchableOpacity
              style={styles.primaryAddAmountBtn}
              onPress={() => onOpenAddAmount(customer)}
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.primaryAddAmountText}>
                {balance > 0 ? 'Add More' : 'Add Amount'}
              </Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.secondaryActionsContainer}>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={navigateToEditCustomer}
            >
              <Ionicons name="create-outline" size={18} color="#2196F3" />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={handleDeleteCustomer}
            >
              <Ionicons name="trash-outline" size={18} color="#f44336" />
              <Text style={styles.deleteBtnText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fullContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
  },

  billCardContent: {
    padding: 12,
  },

  billTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },

  billDate: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '500',
  },

  billStatusContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  billStatusPendingContainer: {
    backgroundColor: '#fff9c4',
  },

  billStatusNoDueContainer: {
    backgroundColor: '#d4edda',
  },

  billStatus: {
    fontSize: 11,
    fontWeight: '700',
  },

  billStatusPending: {
    color: '#f57c00',
  },

  billStatusNoDue: {
    color: '#155724',
  },

  billCustomerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },

  customerInfo: {
    flex: 1,
  },

  billCustomerName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212529',
    marginBottom: 2,
  },

  billVillageName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6c757d',
  },

  amountBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
  },

  billAmountCompact: {
    fontSize: 16,
    fontWeight: '800',
  },

  billAmountDue: {
    color: '#dc3545',
  },

  billAmountPaid: {
    color: '#28a745',
  },

  billContact: {
    fontSize: 13,
    color: '#6c757d',
    marginBottom: 6,
    fontWeight: '500',
  },

  expandIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },

  expandText: {
    fontSize: 11,
    color: '#6c757d',
    fontWeight: '500',
  },

  expandedContent: {
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },

  primaryPaymentContainer: {
    backgroundColor: '#E8F5E8',
  },

  primaryPaymentBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#4CAF50',
    gap: 10,
  },

  primaryPaymentText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },

  primaryAddAmountContainer: {
    backgroundColor: '#E3F2FD',
  },

  primaryAddAmountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: '#2196F3',
    gap: 10,
  },

  primaryAddAmountText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
  },

  secondaryActionsContainer: {
    backgroundColor: '#f8f9fa',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },

  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRightWidth: 1,
    borderRightColor: '#e9ecef',
  },

  editBtnText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
    color: '#2196F3',
  },

  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },

  deleteBtnText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
    color: '#f44336',
  },
});

export default CustomerCard;
