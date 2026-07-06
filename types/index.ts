export interface Expense {
  id: number;
  amount: number;
  category: string;
  account: string;
  date: string;
  payment_method: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
  color: string;
}

export interface Budget {
  id: number;
  category: string;
  limit: number;
  month: string;
}

export interface Account {
  id: number;
  name: string;
  balance: number;
  type: 'cash' | 'bank' | 'credit' | 'easypaisa' | 'jazzcash';
}

export interface ExpenseFormData {
  amount: string;
  category: string;
  account: string;
  date: string;
  payment_method: string;
  notes: string;
}
