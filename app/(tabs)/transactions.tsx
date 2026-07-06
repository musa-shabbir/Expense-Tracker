import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useColorScheme } from 'react-native';
import { useExpenseStore } from '../../store/expenseStore';
import type { Expense } from '../../types';

export default function Transactions() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { expenses, isLoading, fetchExpenses, deleteExpense } = useExpenseStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useFocusEffect(
    useCallback(() => {
      fetchExpenses();
    }, [])
  );

  const filtered = expenses.filter((e) => {
    const matchesSearch =
      e.category.toLowerCase().includes(search.toLowerCase()) ||
      e.notes.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || e.category === filter;
    return matchesSearch && matchesFilter;
  });

  const handleDelete = (id: number) => {
    Alert.alert('Delete Expense', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteExpense(id) },
    ]);
  };

  const renderItem = ({ item }: { item: Expense }) => (
    <TouchableOpacity
      style={[styles.item, isDark && styles.itemDark]}
      onPress={() => router.push(`/edit-expense?id=${item.id}`)}
      onLongPress={() => handleDelete(item.id)}
    >
      <View style={styles.itemLeft}>
        <Text style={[styles.itemCategory, isDark && styles.textLight]}>
          {item.category}
        </Text>
        <Text style={[styles.itemDate, isDark && styles.textMutedDark]}>
          {item.date}
        </Text>
        {item.notes ? (
          <Text style={[styles.itemNotes, isDark && styles.textMutedDark]} numberOfLines={1}>
            {item.notes}
          </Text>
        ) : null}
      </View>
      <Text style={styles.itemAmount}>-${item.amount.toFixed(2)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <TextInput
        style={[styles.searchInput, isDark && styles.searchInputDark]}
        placeholder="Search transactions..."
        placeholderTextColor={isDark ? '#888' : '#999'}
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterRow}>
        {['all', 'Food', 'Transport', 'Shopping', 'Bills'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === f && styles.filterChipTextActive,
                isDark && styles.textMutedDark,
              ]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={fetchExpenses} />
        }
        ListEmptyComponent={
          <Text style={[styles.emptyText, isDark && styles.textMutedDark]}>
            No transactions found
          </Text>
        }
        contentContainerStyle={styles.list}
      />
    </View>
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
  searchInput: {
    margin: 16,
    marginBottom: 8,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  searchInputDark: {
    backgroundColor: '#1a1a2e',
    borderColor: '#333',
    color: '#fff',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
  },
  filterChipText: {
    fontSize: 14,
    color: '#333',
  },
  filterChipTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
  },
  itemDark: {
    backgroundColor: '#1a1a2e',
  },
  itemLeft: {
    flex: 1,
  },
  itemCategory: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  itemDate: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  itemNotes: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 15,
    marginTop: 48,
  },
  textLight: {
    color: '#fff',
  },
  textMutedDark: {
    color: '#888',
  },
});
