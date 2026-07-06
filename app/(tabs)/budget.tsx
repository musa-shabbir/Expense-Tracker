import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useColorScheme } from 'react-native';
import { getBudgets as fetchBudgets, addBudget as createBudget } from '../../storage';
import { useExpenseStore } from '../../store/expenseStore';
import type { Budget } from '../../types';

export default function Budget() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { expenses, isLoading, fetchExpenses } = useExpenseStore();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [newCategory, setNewCategory] = useState('');
  const [newLimit, setNewLimit] = useState('');

  const loadBudgets = async () => {
    const data = await fetchBudgets();
    setBudgets(data);
  };

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
      fetchBudgets().then(setBudgets);
    }, [])
  );

  const handleAddBudget = async () => {
    if (!newCategory.trim() || !newLimit.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    const limit = parseFloat(newLimit);
    if (isNaN(limit) || limit <= 0) {
      Alert.alert('Error', 'Limit must be a positive number');
      return;
    }
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    await createBudget(newCategory, limit, month);
    setNewCategory('');
    setNewLimit('');
    await loadBudgets();
  };

  const getSpending = (category: string) => {
    return expenses
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={fetchExpenses} />
      }
    >
      <View style={[styles.addSection, isDark && styles.addSectionDark]}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Create Budget
        </Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="Category (e.g., Food)"
          placeholderTextColor={isDark ? '#888' : '#999'}
          value={newCategory}
          onChangeText={setNewCategory}
        />
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          placeholder="Monthly Limit ($)"
          placeholderTextColor={isDark ? '#888' : '#999'}
          value={newLimit}
          onChangeText={setNewLimit}
          keyboardType="decimal-pad"
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddBudget}>
          <Text style={styles.addButtonText}>Add Budget</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.listSection}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Active Budgets
        </Text>
        {budgets.map((budget) => {
          const spent = getSpending(budget.category);
          const percentage = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
          const isOverBudget = spent > budget.limit;

          return (
            <View
              key={budget.id}
              style={[styles.budgetCard, isDark && styles.budgetCardDark]}
            >
              <View style={styles.budgetHeader}>
                <Text style={[styles.budgetCategory, isDark && styles.textLight]}>
                  {budget.category}
                </Text>
                <Text style={[styles.budgetAmount, isDark && styles.textLight]}>
                  ${spent.toFixed(2)} / ${budget.limit.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.progressBar, isDark && styles.progressBarDark]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: isOverBudget ? '#FF6B6B' : '#4CAF50',
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.percentageText,
                  isOverBudget && styles.overBudget,
                  isDark && styles.textMuted,
                ]}
              >
                {percentage.toFixed(1)}% used
                {isOverBudget ? ' - Over budget!' : ''}
              </Text>
            </View>
          );
        })}
        {budgets.length === 0 && (
          <Text style={[styles.emptyText, isDark && styles.textMuted]}>
            No budgets set
          </Text>
        )}
      </View>
    </ScrollView>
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
  addSection: {
    margin: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  addSectionDark: {
    backgroundColor: '#1a1a2e',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
  },
  inputDark: {
    borderColor: '#333',
    backgroundColor: '#0d0d1a',
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listSection: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  budgetCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  budgetCardDark: {
    backgroundColor: '#1a1a2e',
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  budgetCategory: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  budgetAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  progressBar: {
    height: 10,
    backgroundColor: '#eee',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarDark: {
    backgroundColor: '#333',
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  percentageText: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  overBudget: {
    color: '#FF6B6B',
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 15,
    marginTop: 24,
  },
  textLight: {
    color: '#fff',
  },
  textMuted: {
    color: '#888',
  },
});
