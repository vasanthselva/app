import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Animated,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { addHistory, Customer, updateCustomerBalance } from '../../services/db';

const MIN_AMOUNT = 1;
const MAX_BALANCE = 10000;

export interface AddAmountModalProps {
  visible: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSuccess: () => void;
}

const NumericInput: React.FC<{
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}> = ({ value, onChangeText, placeholder }) => {
  const handleChange = (text: string) => {
    if (/^\d*\.?\d{0,2}$/.test(text) || text === '') {
      onChangeText(text);
    }
  };

  return (
    <TextInput
      style={styles.modalAmountInput}
      value={value}
      onChangeText={handleChange}
      placeholder={placeholder}
      placeholderTextColor="#999"
      keyboardType="decimal-pad"
      maxLength={8}
      autoFocus
    />
  );
};

const AddAmountModal: React.FC<AddAmountModalProps> = ({
  visible,
  customer,
  onClose,
  onSuccess,
}) => {
  const [addAmount, setAddAmount] = useState('');
  const [addAmountSuccessVisible, setAddAmountSuccessVisible] =
    useState(false);
  const [addAmountScaleAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      setAddAmount('');
    }
  }, [visible]);

  const submitAddAmount = async () => {
    const amount = parseFloat(addAmount || '0');

    if (!amount || amount < MIN_AMOUNT) {
      Alert.alert('Error', `Minimum amount is ₹${MIN_AMOUNT}`);
      return;
    }
    if (!customer) return;

    const currentBalance = customer.balance ?? 0;
    const newBalance = currentBalance + amount;

    if (newBalance > MAX_BALANCE) {
      Alert.alert('Invalid amount', `Total cannot exceed ₹${MAX_BALANCE}`);
      return;
    }

    try {
      await updateCustomerBalance(customer.id, newBalance);

      // 🔥 FIXED: 5 separate arguments
      await addHistory(
        customer.id,
        customer.name,
        customer.villageName ?? '',
        amount,
        'ADD'
      );

      showAddAmountSuccess();
    } catch {
      Alert.alert('Error', 'Failed to add amount');
    }
  };

  const showAddAmountSuccess = () => {
    onClose();
    setTimeout(() => {
      setAddAmountSuccessVisible(true);
      Animated.spring(addAmountScaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }, 300);
  };

  const hideAddAmountSuccess = () => {
    setAddAmountSuccessVisible(false);
    addAmountScaleAnim.setValue(0);
    onSuccess();
  };

  const newTotal =
    (customer?.balance ?? 0) + parseFloat(addAmount || '0') || 0;

  return (
    <>
      {/* Input modal */}
      <Modal transparent visible={visible} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.paymentModal}>
            <View style={styles.modalHeader}>
              <Ionicons
                name="person-circle-outline"
                size={48}
                color="#2196F3"
              />
              <View style={styles.modalCustomerInfo}>
                <Text style={styles.modalCustomerName}>
                  {customer?.name}
                </Text>
                <Text style={styles.modalCustomerVillage}>
                  {customer?.villageName}
                </Text>
              </View>
              <Text style={styles.modalCurrentBalance}>
                Current: ₹{(customer?.balance ?? 0).toFixed(0)}
              </Text>
            </View>

            <View style={styles.modalPaymentInput}>
              <Text style={styles.modalInputLabel}>Add Amount</Text>
              <View style={styles.inputWithCurrency}>
                <Text style={styles.currencySymbol}>₹</Text>
                <NumericInput
                  value={addAmount}
                  onChangeText={setAddAmount}
                  placeholder="1"
                />
              </View>
              <Text style={styles.newBalanceText}>
                New Total: ₹{newTotal.toFixed(0)}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryModalButtonBlue,
                (!addAmount ||
                  parseFloat(addAmount || '0') < MIN_AMOUNT) &&
                  styles.primaryModalButtonDisabled,
              ]}
              onPress={submitAddAmount}
              disabled={
                !addAmount || parseFloat(addAmount || '0') < MIN_AMOUNT
              }
            >
              <Ionicons name="add-circle" size={28} color="#fff" />
              <Text style={styles.primaryModalButtonText}>
                Add Amount (₹{Math.round(parseFloat(addAmount || '0'))})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={onClose}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success modal */}
      <Modal
        transparent
        visible={addAmountSuccessVisible}
        animationType="fade"
      >
        <View style={styles.addAmountSuccessOverlay}>
          <Animated.View
            style={[
              styles.successContainer,
              {
                transform: [{ scale: addAmountScaleAnim }],
              },
            ]}
          >
            <View style={styles.successCheckmark}>
              <Ionicons
                name="add-circle"
                size={96}
                color="#2196F3"
              />
            </View>
            <Text style={styles.successTitle}>Amount Added!</Text>
            <Text style={styles.successSubtitle}>
              ₹{Math.round(parseFloat(addAmount || '0'))} added to{' '}
              {customer?.name}
            </Text>
            <TouchableOpacity
              style={styles.successButtonBlue}
              onPress={hideAddAmountSuccess}
            >
              <Text style={styles.successButtonText}>Continue</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

export default AddAmountModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  paymentModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    maxWidth: 400,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalCustomerInfo: {
    alignItems: 'center',
    marginVertical: 8,
  },
  modalCustomerName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#212529',
    marginBottom: 4,
  },
  modalCustomerVillage: {
    fontSize: 16,
    color: '#6c757d',
  },
  modalCurrentBalance: {
    fontSize: 20,
    fontWeight: '700',
    color: '#28a745',
    marginTop: 8,
  },
  modalPaymentInput: {
    marginBottom: 24,
  },
  modalInputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212529',
    marginBottom: 12,
  },
  inputWithCurrency: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 2,
    borderColor: '#e9ecef',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2196F3',
    marginRight: 8,
  },
  modalAmountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: '#212529',
  },
  newBalanceText: {
    fontSize: 16,
    color: '#2196F3',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '600',
  },
  primaryModalButtonBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2196F3',
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 16,
  },
  primaryModalButtonDisabled: {
    backgroundColor: '#ccc',
  },
  primaryModalButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginLeft: 12,
  },
  modalCancelButton: {
    paddingVertical: 16,
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6c757d',
    textAlign: 'center',
  },
  addAmountSuccessOverlay: {
    flex: 1,
    backgroundColor: 'rgba(33, 150, 243, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  successContainer: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 20,
  },
  successCheckmark: {
    marginBottom: 20,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#212529',
    marginBottom: 8,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 18,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 32,
  },
  successButtonBlue: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  successButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
});
