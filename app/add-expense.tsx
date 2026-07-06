import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useExpenseStore } from '../store/expenseStore';
import { getCategories, getAccounts } from '../storage';
import Toast from 'react-native-toast-message';
import type { Category, Account } from '../types';

export default function AddExpense() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { addExpense, isLoading } = useExpenseStore();

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [account, setAccount] = useState('');
  const [date, setDate] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [notes, setNotes] = useState('');

  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    getCategories().then(setCategories);
    getAccounts().then(setAccounts);
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
  }, []);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }
    if (!category) {
      newErrors.category = 'Please select a category';
    }
    if (!account) {
      newErrors.account = 'Please select an account';
    }
    if (!date) {
      newErrors.date = 'Please select a date';
    }
    if (!paymentMethod) {
      newErrors.paymentMethod = 'Please select a payment method';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    await addExpense({
      amount,
      category,
      account,
      date,
      payment_method: paymentMethod,
      notes,
    });
    Toast.show({ type: 'success', text1: 'Expense added successfully' });
    router.back();
  };

  const inputStyle = (field: string) => [
    styles.input,
    isDark && styles.inputDark,
    errors[field] && styles.inputError,
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={[styles.container, isDark && styles.containerDark]}
        contentContainerStyle={styles.content}
      >
        {/* Amount */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>Amount *</Text>
          <TextInput
            style={inputStyle('amount')}
            placeholder="0.00"
            placeholderTextColor={isDark ? '#888' : '#999'}
            value={amount}
            onChangeText={(text) => {
              setAmount(text);
              if (errors.amount) setErrors((e) => ({ ...e, amount: '' }));
            }}
            keyboardType="decimal-pad"
          />
          {errors.amount ? (
            <Text style={styles.errorText}>{errors.amount}</Text>
          ) : null}
        </View>

        {/* Category */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>Category *</Text>
          <View style={styles.optionsRow}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.optionChip,
                  category === cat.name && styles.optionChipActive,
                ]}
                onPress={() => {
                  setCategory(cat.name);
                  if (errors.category) setErrors((e) => ({ ...e, category: '' }));
                }}
              >
                <Text style={styles.optionIcon}>{cat.icon}</Text>
                <Text
                  style={[
                    styles.optionText,
                    category === cat.name && styles.optionTextActive,
                  ]}
                >
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.category ? (
            <Text style={styles.errorText}>{errors.category}</Text>
          ) : null}
        </View>

        {/* Account */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>Account *</Text>
          <View style={styles.optionsRow}>
            {accounts.map((acc) => (
              <TouchableOpacity
                key={acc.id}
                style={[
                  styles.optionChip,
                  account === acc.name && styles.optionChipActive,
                ]}
                onPress={() => {
                  setAccount(acc.name);
                  if (errors.account) setErrors((e) => ({ ...e, account: '' }));
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    account === acc.name && styles.optionTextActive,
                  ]}
                >
                  {acc.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.account ? (
            <Text style={styles.errorText}>{errors.account}</Text>
          ) : null}
        </View>

        {/* Date */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>Date *</Text>
          <TextInput
            style={inputStyle('date')}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={isDark ? '#888' : '#999'}
            value={date}
            onChangeText={(text) => {
              setDate(text);
              if (errors.date) setErrors((e) => ({ ...e, date: '' }));
            }}
          />
          {errors.date ? (
            <Text style={styles.errorText}>{errors.date}</Text>
          ) : null}
        </View>

        {/* Payment Method */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>
            Payment Method *
          </Text>
          <View style={styles.optionsRow}>
            {['Cash', 'Card', 'Online Transfer', 'Mobile Wallet'].map((method) => (
              <TouchableOpacity
                key={method}
                style={[
                  styles.optionChip,
                  paymentMethod === method && styles.optionChipActive,
                ]}
                onPress={() => {
                  setPaymentMethod(method);
                  if (errors.paymentMethod)
                    setErrors((e) => ({ ...e, paymentMethod: '' }));
                }}
              >
                <Text
                  style={[
                    styles.optionText,
                    paymentMethod === method && styles.optionTextActive,
                  ]}
                >
                  {method}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.paymentMethod ? (
            <Text style={styles.errorText}>{errors.paymentMethod}</Text>
          ) : null}
        </View>

        {/* Notes */}
        <View style={styles.field}>
          <Text style={[styles.label, isDark && styles.textLight]}>Notes</Text>
          <TextInput
            style={[styles.input, styles.textArea, isDark && styles.inputDark]}
            placeholder="Optional notes..."
            placeholderTextColor={isDark ? '#888' : '#999'}
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Adding...' : 'Add Expense'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  containerDark: {
    backgroundColor: '#0d0d1a',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#000',
  },
  inputDark: {
    borderColor: '#333',
    backgroundColor: '#1a1a2e',
    color: '#fff',
  },
  inputError: {
    borderColor: '#FF6B6B',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 13,
    marginTop: 4,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    gap: 4,
  },
  optionChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  optionIcon: {
    fontSize: 16,
  },
  optionText: {
    fontSize: 14,
    color: '#333',
  },
  optionTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  textLight: {
    color: '#fff',
  },
});
