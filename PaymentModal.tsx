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

export interface PaymentModalProps {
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

const PaymentModal: React.FC<PaymentModalProps> = ({
  visible,
  customer,
  onClose,
  onSuccess,
}) => {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentSuccessVisible, setPaymentSuccessVisible] = useState(false);
  const [successScaleAnim] = useState(new Animated.Value(0));
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setPaymentAmount('');
    }
  }, [visible]);

  const submitPayment = async () => {
    const amount = parseFloat(paymentAmount || '0');

    if (!amount || amount < MIN_AMOUNT) {
      Alert.alert('Error', `Minimum payment amount is ₹${MIN_AMOUNT}`);
      return;
    }
    if (!customer) return;

    const currentBalance = customer.balance ?? 0;

    if (amount > currentBalance) {
      Alert.alert(
        'Invalid amount',
        `Payment cannot exceed current balance of ₹${currentBalance.toFixed(0)}`
      );
      return;
    }

    setIsLoading(true);

    try {
      const newBalance = currentBalance - amount;

      // Update customer balance
      await updateCustomerBalance(customer.id, newBalance);

      // 🔥 FIXED: 5 separate arguments
      await addHistory(
        customer.id,
        customer.name,
        customer.villageName ?? '',
        amount,
        'SUBTRACT'
      );

      showPaymentSuccess();
    } catch (error) {
      console.error('Payment error:', error);
      Alert.alert('Error', 'Failed to process payment');
      setIsLoading(false);
    }
  };

  const showPaymentSuccess = () => {
    setIsLoading(false);
    onClose();
    setTimeout(() => {
      setPaymentSuccessVisible(true);
      Animated.spring(successScaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }, 300);
  };

  const hidePaymentSuccess = () => {
    setPaymentSuccessVisible(false);
    successScaleAnim.setValue(0);
    onSuccess();
  };

  const remaining =
    (customer?.balance ?? 0) - parseFloat(paymentAmount || '0') || 0;

  return (
    <>
      {/* Input Modal */}
      <Modal transparent visible={visible} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.paymentModal}>
            <View style={styles.modalHeader}>
              <Ionicons
                name="person-circle-outline"
                size={48}
                color="#4CAF50"
              />
              <View style={styles.modalCustomerInfo}>
                <Text style={styles.modalCustomerName}>
                  {customer?.name}
                </Text>
                <Text style={styles.modalCustomerVillage}>
                  {customer?.villageName}
                </Text>
              </View>
              <Text style={styles.modalDueAmount}>
                Due: ₹{(customer?.balance ?? 0).toFixed(0)}
              </Text>
            </View>

            <View style={styles.modalPaymentInput}>
              <Text style={styles.modalInputLabel}>Payment Amount</Text>
              <View style={styles.inputWithCurrency}>
                <Text style={styles.currencySymbol}>₹</Text>
                <NumericInput
                  value={paymentAmount}
                  onChangeText={setPaymentAmount}
                  placeholder="1"
                />
              </View>
              <Text style={styles.remainingBalanceText}>
                Remaining: ₹{remaining.toFixed(0)}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryModalButton,
                (!paymentAmount ||
                  parseFloat(paymentAmount || '0') < MIN_AMOUNT ||
                  isLoading) && styles.primaryModalButtonDisabled,
              ]}
              onPress={submitPayment}
              disabled={
                !paymentAmount ||
                parseFloat(paymentAmount || '0') < MIN_AMOUNT ||
                isLoading
              }
            >
              <Ionicons name="checkmark-circle" size={28} color="#fff" />
              <Text style={styles.primaryModalButtonText}>
                {isLoading
                  ? 'Processing...'
                  : `Receive Payment (₹${Math.round(parseFloat(paymentAmount || '0'))})`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalCancelButton}
              onPress={onClose}
              disabled={isLoading}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal transparent visible={paymentSuccessVisible} animationType="fade">
        <View style={styles.successOverlay}>
          <Animated.View
            style={[
              styles.successContainer,
              {
                transform: [{ scale: successScaleAnim }],
              },
            ]}
          >
            <View style={styles.successCheckmark}>
              <Ionicons
                name="checkmark-circle"
                size={96}
                color="#4CAF50"
              />
            </View>
            <Text style={styles.successTitle}>Payment Received!</Text>
            <Text style={styles.successSubtitle}>
              ₹{Math.round(parseFloat(paymentAmount || '0'))} from{' '}
              {customer?.name}
            </Text>
            <TouchableOpacity
              style={styles.successButton}
              onPress={hidePaymentSuccess}
            >
              <Text style={styles.successButtonText}>Continue</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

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
  modalDueAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#dc3545',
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
    color: '#4CAF50',
    marginRight: 8,
  },
  modalAmountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '800',
    color: '#212529',
  },
  remainingBalanceText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 8,
  },
  primaryModalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4CAF50',
    paddingVertical: 18,
    borderRadius: 16,
    marginBottom: 16,
  },
  primaryModalButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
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
  successOverlay: {
    flex: 1,
    backgroundColor: 'rgba(76, 175, 80, 0.9)',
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
  successButton: {
    backgroundColor: '#4CAF50',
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

export default PaymentModal;
