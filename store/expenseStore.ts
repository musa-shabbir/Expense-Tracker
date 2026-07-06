import { create } from 'zustand';
import * as storage from '../storage';
import type { Expense, ExpenseFormData } from '../types';

interface ExpenseState {
  expenses: Expense[];
  isLoading: boolean;
  error: string | null;
  fetchExpenses: () => Promise<void>;
  addExpense: (data: ExpenseFormData) => Promise<void>;
  updateExpense: (id: number, data: ExpenseFormData) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  totalExpenses: () => number;
}

export const useExpenseStore = create<ExpenseState>((set, get) => ({
  expenses: [],
  isLoading: false,
  error: null,

  fetchExpenses: async () => {
    set({ isLoading: true, error: null });
    try {
      const expenses = await storage.getExpenses();
      set({ expenses, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  addExpense: async (data: ExpenseFormData) => {
    set({ isLoading: true, error: null });
    try {
      await storage.addExpense(data);
      await get().fetchExpenses();
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  updateExpense: async (id: number, data: ExpenseFormData) => {
    set({ isLoading: true, error: null });
    try {
      await storage.updateExpense(id, data);
      await get().fetchExpenses();
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  deleteExpense: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      await storage.deleteExpense(id);
      await get().fetchExpenses();
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  totalExpenses: () => {
    return get().expenses.reduce((sum, e) => sum + e.amount, 0);
  },
}));
