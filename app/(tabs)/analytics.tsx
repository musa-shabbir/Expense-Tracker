import { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useExpenseStore } from '../../store/expenseStore';

export default function Analytics() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { expenses, isLoading, fetchExpenses } = useExpenseStore();

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [])
  );

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const avgDaily = expenses.length > 0 ? totalExpenses / expenses.length : 0;
  const highestExpense = expenses.reduce(
    (max, e) => (e.amount > max.amount ? e : max),
    expenses[0] || { amount: 0, category: 'N/A' }
  );

  const categoryTotals: Record<string, number> = {};
  expenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .sort(([, a], [, b]) => b - a);

  const mostUsedCategory = sortedCategories[0]?.[0] || 'N/A';

  return (
    <ScrollView
      style={[styles.container, isDark && styles.containerDark]}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={fetchExpenses} />
      }
    >
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, isDark && styles.statCardDark]}>
          <Text style={[styles.statValue, isDark && styles.textLight]}>
            ${totalExpenses.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.textMuted]}>
            Total Expenses
          </Text>
        </View>
        <View style={[styles.statCard, isDark && styles.statCardDark]}>
          <Text style={[styles.statValue, isDark && styles.textLight]}>
            ${avgDaily.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.textMuted]}>
            Avg per Transaction
          </Text>
        </View>
        <View style={[styles.statCard, isDark && styles.statCardDark]}>
          <Text style={[styles.statValue, isDark && styles.textLight]}>
            ${highestExpense.amount.toFixed(2)}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.textMuted]}>
            Highest Expense
          </Text>
        </View>
        <View style={[styles.statCard, isDark && styles.statCardDark]}>
          <Text style={[styles.statValue, isDark && styles.textLight]}>
            {mostUsedCategory}
          </Text>
          <Text style={[styles.statLabel, isDark && styles.textMuted]}>
            Most Used Category
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, isDark && styles.textLight]}>
          Spending by Category
        </Text>
        {sortedCategories.map(([category, amount]) => {
          const percentage = totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0;
          return (
            <View key={category} style={styles.categoryRow}>
              <View style={styles.categoryHeader}>
                <Text style={[styles.categoryName, isDark && styles.textLight]}>
                  {category}
                </Text>
                <Text style={[styles.categoryAmount, isDark && styles.textLight]}>
                  ${amount.toFixed(2)}
                </Text>
              </View>
              <View style={[styles.progressBar, isDark && styles.progressBarDark]}>
                <View
                  style={[styles.progressFill, { width: `${percentage}%` }]}
                />
              </View>
              <Text style={[styles.percentageText, isDark && styles.textMuted]}>
                {percentage.toFixed(1)}%
              </Text>
            </View>
          );
        })}
        {expenses.length === 0 && (
          <Text style={[styles.emptyText, isDark && styles.textMuted]}>
            No data yet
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
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    gap: 12,
  },
  statCard: {
    width: '47%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
  },
  statCardDark: {
    backgroundColor: '#1a1a2e',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000',
  },
  statLabel: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  section: {
    padding: 16,
    paddingTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 16,
  },
  categoryRow: {
    marginBottom: 16,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 14,
    color: '#333',
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarDark: {
    backgroundColor: '#333',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
  percentageText: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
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
