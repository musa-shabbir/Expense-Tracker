import { documentDirectory, readAsStringAsync, writeAsStringAsync } from 'expo-file-system/legacy';
import type { Expense, ExpenseFormData, Category, Budget, Account } from '../types';

interface AppData {
  expenses: Expense[];
  categories: Category[];
  budgets: Budget[];
  accounts: Account[];
  nextExpenseId: number;
  nextBudgetId: number;
}

const FILE_PATH = (documentDirectory ?? '') + 'expense-tracker-data.json';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 1, name: 'Food', icon: '🍕', color: '#FF6B6B' },
  { id: 2, name: 'Transport', icon: '🚗', color: '#4ECDC4' },
  { id: 3, name: 'Shopping', icon: '🛍️', color: '#45B7D1' },
  { id: 4, name: 'Bills', icon: '📄', color: '#96CEB4' },
  { id: 5, name: 'Entertainment', icon: '🎬', color: '#FFEAA7' },
  { id: 6, name: 'Health', icon: '💊', color: '#DDA0DD' },
  { id: 7, name: 'Education', icon: '📚', color: '#98D8C8' },
  { id: 8, name: 'Salary', icon: '💰', color: '#4CAF50' },
  { id: 9, name: 'Investment', icon: '📈', color: '#2196F3' },
  { id: 10, name: 'Other', icon: '📁', color: '#9E9E9E' },
];

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 1, name: 'Cash', balance: 0, type: 'cash' },
  { id: 2, name: 'Bank Account', balance: 0, type: 'bank' },
  { id: 3, name: 'Credit Card', balance: 0, type: 'credit' },
  { id: 4, name: 'Easypaisa', balance: 0, type: 'easypaisa' },
  { id: 5, name: 'JazzCash', balance: 0, type: 'jazzcash' },
];

function getDefaultData(): AppData {
  return {
    expenses: [],
    categories: DEFAULT_CATEGORIES,
    budgets: [],
    accounts: DEFAULT_ACCOUNTS,
    nextExpenseId: 1,
    nextBudgetId: 1,
  };
}

let cachedData: AppData | null = null;

async function loadData(): Promise<AppData> {
  if (cachedData) return cachedData;

  try {
    const raw = await readAsStringAsync(FILE_PATH);
    const data = JSON.parse(raw) as AppData;
    cachedData = data;
    return data;
  } catch {
    const data = getDefaultData();
    cachedData = data;
    await saveData(data);
    return data;
  }
}

async function saveData(data: AppData): Promise<void> {
  cachedData = data;
  await writeAsStringAsync(FILE_PATH, JSON.stringify(data));
}

export async function getExpenses(): Promise<Expense[]> {
  const data = await loadData();
  return data.expenses;
}

export async function addExpense(form: ExpenseFormData): Promise<Expense> {
  const data = await loadData();
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  const expense: Expense = {
    id: data.nextExpenseId,
    amount: parseFloat(form.amount),
    category: form.category,
    account: form.account,
    date: form.date,
    payment_method: form.payment_method,
    notes: form.notes,
    created_at: now,
    updated_at: now,
  };
  data.expenses.push(expense);
  data.nextExpenseId++;
  await saveData(data);
  return expense;
}

export async function updateExpense(id: number, form: ExpenseFormData): Promise<void> {
  const data = await loadData();
  const idx = data.expenses.findIndex((e) => e.id === id);
  if (idx === -1) return;
  const now = new Date().toISOString().replace('T', ' ').slice(0, 19);
  data.expenses[idx] = {
    ...data.expenses[idx],
    amount: parseFloat(form.amount),
    category: form.category,
    account: form.account,
    date: form.date,
    payment_method: form.payment_method,
    notes: form.notes,
    updated_at: now,
  };
  await saveData(data);
}

export async function deleteExpense(id: number): Promise<void> {
  const data = await loadData();
  data.expenses = data.expenses.filter((e) => e.id !== id);
  await saveData(data);
}

export async function getCategories(): Promise<Category[]> {
  const data = await loadData();
  return data.categories;
}

export async function getAccounts(): Promise<Account[]> {
  const data = await loadData();
  return data.accounts;
}

export async function getBudgets(): Promise<Budget[]> {
  const data = await loadData();
  return data.budgets;
}

export async function addBudget(category: string, limit: number, month: string): Promise<Budget> {
  const data = await loadData();
  const budget: Budget = {
    id: data.nextBudgetId,
    category,
    limit,
    month,
  };
  data.budgets.push(budget);
  data.nextBudgetId++;
  await saveData(data);
  return budget;
}

export async function clearAll(): Promise<void> {
  const data = getDefaultData();
  await saveData(data);
}
