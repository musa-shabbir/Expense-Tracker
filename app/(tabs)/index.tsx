import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useExpenseStore } from '../../store/expenseStore';

export default function Dashboard() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { expenses, isLoading, fetchExpenses } = useExpenseStore();
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [currentMonth, setCurrentMonth] = useState('');

  useEffect(() => {
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    setCurrentMonth(month);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [])
  );

  useEffect(() => {
    const income = expenses
      .filter((e) => e.amount > 0)
      .reduce((sum, e) => sum + e.amount, 0);
    const expense = expenses
      .filter((e) => e.amount > 0)
      .reduce((sum, e) => sum + e.amount, 0);
    setMonthlyIncome(income);
    setMonthlyExpenses(expense);
  }, [expenses]);

  const styles = makeStyles(isDark);

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={fetchExpenses} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Welcome back</Text>
        <Text style={styles.totalBalance}>
          ${monthlyIncome.toFixed(2)}
        </Text>
        <Text style={styles.balanceLabel}>Total Balance</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statAmount}>${monthlyExpenses.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Expenses</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statAmount}>${(monthlyIncome - monthlyExpenses).toFixed(2)}</Text>
          <Text style={styles.statLabel}>Savings</Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-expense')}
        >
          <Text style={styles.addButtonIcon}>+</Text>
          <Text style={styles.addButtonText}>Add Expense</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recentSection}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        {expenses.slice(0, 5).map((expense) => (
          <TouchableOpacity
            key={expense.id}
            style={styles.transactionItem}
            onPress={() => router.push(`/edit-expense?id=${expense.id}`)}
          >
            <View style={styles.transactionLeft}>
              <Text style={styles.transactionCategory}>{expense.category}</Text>
              <Text style={styles.transactionDate}>{expense.date}</Text>
            </View>
            <Text style={styles.transactionAmount}>
              -${expense.amount.toFixed(2)}
            </Text>
          </TouchableOpacity>
        ))}
        {expenses.length === 0 && (
          <Text style={styles.emptyText}>No transactions yet</Text>
        )}
      </View>
    </ScrollView>
  );
}

function makeStyles(isDark: boolean) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: isDark ? '#0d0d1a' : '#f5f5f5',
    },
    header: {
      padding: 24,
      paddingTop: 16,
      backgroundColor: isDark ? '#1a1a2e' : '#fff',
      borderBottomLeftRadius: 24,
      borderBottomRightRadius: 24,
    },
    greeting: {
      fontSize: 16,
      color: isDark ? '#888' : '#666',
      marginBottom: 8,
    },
    totalBalance: {
      fontSize: 40,
      fontWeight: '700',
      color: isDark ? '#fff' : '#000',
    },
    balanceLabel: {
      fontSize: 14,
      color: isDark ? '#888' : '#666',
      marginTop: 4,
    },
    statsRow: {
      flexDirection: 'row',
      padding: 16,
      gap: 12,
    },
    statCard: {
      flex: 1,
      backgroundColor: isDark ? '#1a1a2e' : '#fff',
      borderRadius: 16,
      padding: 16,
    },
    statAmount: {
      fontSize: 22,
      fontWeight: '700',
      color: isDark ? '#fff' : '#000',
    },
    statLabel: {
      fontSize: 13,
      color: isDark ? '#888' : '#666',
      marginTop: 4,
    },
    quickActions: {
      paddingHorizontal: 16,
      marginBottom: 16,
    },
    addButton: {
      backgroundColor: '#007AFF',
      borderRadius: 16,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    addButtonIcon: {
      fontSize: 24,
      color: '#fff',
      fontWeight: '600',
    },
    addButtonText: {
      fontSize: 16,
      color: '#fff',
      fontWeight: '600',
    },
    recentSection: {
      padding: 16,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: isDark ? '#fff' : '#000',
      marginBottom: 12,
    },
    transactionItem: {
      backgroundColor: isDark ? '#1a1a2e' : '#fff',
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    transactionLeft: {
      flex: 1,
    },
    transactionCategory: {
      fontSize: 16,
      fontWeight: '500',
      color: isDark ? '#fff' : '#000',
    },
    transactionDate: {
      fontSize: 13,
      color: isDark ? '#888' : '#666',
      marginTop: 2,
    },
    transactionAmount: {
      fontSize: 16,
      fontWeight: '600',
      color: '#FF6B6B',
    },
    emptyText: {
      textAlign: 'center',
      color: isDark ? '#888' : '#999',
      fontSize: 15,
      marginTop: 24,
    },
  });
}
