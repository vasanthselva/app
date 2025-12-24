import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { OrderStackParamList } from '../../App';
import { addOrder } from '../../services/db';

type Props = NativeStackScreenProps<OrderStackParamList, 'AddOrder'>;

export default function AddOrderScreen({ route, navigation }: Props) {
  const customerId = route.params?.customerId; // ✅ SAFE
  const [amount, setAmount] = useState('');

  const onSave = () => {
    if (!customerId) {
      Alert.alert('Error', 'Customer not found');
      return;
    }

    const value = Number(amount);

    if (isNaN(value) || value <= 0) {
      Alert.alert('Error', 'Enter a valid amount');
      return;
    }

    addOrder(
      customerId,
      0,                 // oldAmount
      value,             // newAmount
      value,             // totalAmount
      new Date().toISOString()
    );

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add Order</Text>

      <TextInput
        placeholder="Amount"
        placeholderTextColor="#777"
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={onSave}>
        <Text style={styles.buttonText}>Save Order</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#000',
  },
  title: {
    color: '#fff',
    fontSize: 22,
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#222',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#00ff88',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#000',
    fontWeight: 'bold',
  },
});
