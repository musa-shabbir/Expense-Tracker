# Expense Tracker App

## Overview

A cross-platform expense tracking mobile/web app built with **Expo (SDK 57)**, **React Native**, and **TypeScript**. Uses **Zustand** for state management and **expo-file-system** for persistent JSON file-based storage.

## Tech Stack

| Layer          | Technology                            |
| -------------- | ------------------------------------- |
| Framework      | Expo SDK 57 + React Native 0.86       |
| Language       | TypeScript ~6.0                       |
| Navigation     | expo-router (file-based routing)      |
| State Mgmt     | Zustand ^5.0                          |
| Persistence    | expo-file-system (JSON file)          |
| Build Tool     | Metro bundler                         |

## Project Structure

```
expense-tracker/
├── app/                         # Routes (expo-router file-based)
│   ├── _layout.tsx              # Root layout (Stack navigator)
│   ├── add-expense.tsx          # Add expense modal
│   ├── edit-expense.tsx         # Edit expense modal
│   └── (tabs)/                  # Bottom tab navigator
│       ├── _layout.tsx          # Tab layout config
│       ├── index.tsx            # Dashboard tab
│       ├── transactions.tsx     # Transactions list tab
│       ├── analytics.tsx        # Spending analytics tab
│       ├── budget.tsx           # Budget management tab
│       └── settings.tsx         # Settings tab
├── storage/
│   └── index.ts                 # JSON file-based data persistence layer
├── store/
│   └── expenseStore.ts          # Zustand store (expenses state + CRUD)
├── types/
│   └── index.ts                 # Shared TypeScript interfaces
├── assets/                      # Static assets (icons, splash)
├── app.json                     # Expo configuration
├── metro.config.js              # Metro bundler config
├── tsconfig.json                # TypeScript config
└── package.json                 # Dependencies & scripts
```

## Architecture & Data Flow

```
User Action (tap button, submit form)
        │
        ▼
Zustand Store (store/expenseStore.ts)
  - holds expenses[], isLoading, error
  - provides fetchExpenses / addExpense / updateExpense / deleteExpense
        │
        ▼
Storage Layer (storage/index.ts)
  - loadData()  ──► read JSON file from device filesystem
  - saveData()  ──► write JSON file to device filesystem
  - In-memory cache (cachedData) avoids repeated reads
        │
        ▼
File: documentDirectory/expense-tracker-data.json
  - Single JSON file containing all app data
  - Schema: { expenses, categories, budgets, accounts, nextExpenseId, nextBudgetId }
```

### Key Design Decisions

- **No SQLite**: Replaced `expo-sqlite` with `expo-file-system/legacy` to avoid OPFS access handle conflicts on web. Data is stored as a single JSON file, which works reliably across all platforms.
- **In-memory cache**: The JSON file is read once into memory (`cachedData`); every subsequent read returns the cached copy. Writes persist immediately to disk.
- **Auto-seed**: First launch creates default categories (Food, Transport, etc.) and accounts (Cash, Bank, etc.) if no data file exists.
- **Zustand as thin facade**: The store delegates all persistence to the `storage` module; it only manages React component state and re-renders.

## Data Types (`types/index.ts`)

| Type             | Fields                                                                 |
| ---------------- | ---------------------------------------------------------------------- |
| `Expense`        | id, amount, category, account, date, payment_method, notes, created_at, updated_at |
| `Category`       | id, name, icon, color                                                  |
| `Budget`         | id, category, limit, month                                             |
| `Account`        | id, name, balance, type                                                |
| `ExpenseFormData`| amount (string), category, account, date, payment_method, notes        |

## Storage Layer (`storage/index.ts`)

### Internal Data Shape (`AppData`)

```typescript
interface AppData {
  expenses: Expense[];
  categories: Category[];
  budgets: Budget[];
  accounts: Account[];
  nextExpenseId: number;   // auto-increment counter for expenses
  nextBudgetId: number;    // auto-increment counter for budgets
}
```

### Exported API

| Function           | Returns              | Description                           |
| ------------------ | -------------------- | ------------------------------------- |
| `getExpenses()`    | `Promise<Expense[]>` | All expenses, cached                  |
| `addExpense(form)` | `Promise<Expense>`   | Append, auto-increment id, save       |
| `updateExpense(id, form)` | `Promise<void>` | Find by id, update fields, save       |
| `deleteExpense(id)` | `Promise<void>`     | Filter out by id, save                |
| `getCategories()`  | `Promise<Category[]>`| Read-only categories (seeded once)    |
| `getAccounts()`    | `Promise<Account[]>` | Read-only accounts (seeded once)      |
| `getBudgets()`     | `Promise<Budget[]>`  | All budget entries                    |
| `addBudget(cat, limit, month)` | `Promise<Budget>` | Create budget, auto-increment id |
| `clearAll()`       | `Promise<void>`      | Reset to default data (fresh seed)    |

### Persistence Details

- **File path**: `{documentDirectory}/expense-tracker-data.json`
- **Read**: `readAsStringAsync` → `JSON.parse`
- **Write**: `JSON.stringify` → `writeAsStringAsync`
- **Cache invalidation**: In-memory `cachedData` is reset only when the JS module reloads (HMR / cold start). All mutations go through `saveData()` which updates both the cache and the file.

## State Management (`store/expenseStore.ts`)

The Zustand store provides a reactive state for React components:

```typescript
interface ExpenseState {
  expenses: Expense[];           // currently loaded expenses
  isLoading: boolean;            // true during async operations
  error: string | null;          // last error message
  fetchExpenses: () => Promise<void>;
  addExpense: (data: ExpenseFormData) => Promise<void>;
  updateExpense: (id: number, data: ExpenseFormData) => Promise<void>;
  deleteExpense: (id: number) => Promise<void>;
  totalExpenses: () => number;
}
```

Every mutating action (`addExpense`, `updateExpense`, `deleteExpense`) calls the storage function then refreshes by calling `fetchExpenses()`.

## Routing (`app/`)

File-based routing via expo-router:

```
app/_layout.tsx                   Root Stack
├── app/(tabs)/_layout.tsx        Bottom Tab Navigator
│   ├── index           ──► Dashboard (summary, quick add)
│   ├── transactions    ──► Full list with search/filter
│   ├── analytics       ──► Stats by category
│   ├── budget          ──► Budget creation & progress
│   └── settings        ──► Theme toggle, currency, delete all
├── app/add-expense.tsx           Modal: create expense
└── app/edit-expense.tsx          Modal: edit/delete expense
```

## Screens

### Dashboard (`(tabs)/index.tsx`)
- Displays total balance, monthly expenses, savings
- "Add Expense" button navigates to modal
- Shows 5 most recent transactions
- Pull-to-refresh reloads data

### Transactions (`(tabs)/transactions.tsx`)
- FlatList of all expenses with search bar
- Filter chips by category
- Tap to edit, long-press to delete
- Pull-to-refresh

### Analytics (`(tabs)/analytics.tsx`)
- Summary cards: total, avg, highest, most-used category
- Per-category breakdown with progress bars
- Pull-to-refresh

### Budget (`(tabs)/budget.tsx`)
- Create budget by category + monthly limit
- Shows progress bar per budget (green / red if over budget)
- Pull-to-refresh

### Settings (`(tabs)/settings.tsx`)
- Dark mode toggle (follows system)
- Currency selection (USD, PKR, EUR)
- "Delete All Data" button (resets to seed state)

### Add/Edit Expense (modals)
- Form with amount, category, account, date, payment method, notes
- Validation on all required fields
- Categories and accounts loaded from storage on mount

## Styling

- **Dark mode**: All screens use `useColorScheme()` and toggle styles via `isDark` boolean
- **Color palette**: Light (#f5f5f5 / #fff), Dark (#0d0d1a / #1a1a2e), Accent (#007AFF), Danger (#FF6B6B)
- **Components**: No component library — everything is built with React Native core components (`View`, `Text`, `TextInput`, `TouchableOpacity`, `ScrollView`, `FlatList`)

## Scripts

```sh
npm run start     # expo start
npm run android   # expo start --android
npm run ios       # expo start --ios
npm run web       # expo start --web
```

## Dependencies (`package.json`)

- **Runtime**: expo, expo-router, expo-file-system, expo-status-bar, expo-constants, expo-linking
- **React Native**: react, react-dom, react-native, react-native-web
- **Navigation**: react-native-screens, react-native-safe-area-context, react-native-gesture-handler, react-native-reanimated
- **State**: zustand

## Bundler Config (`metro.config.js`)

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('wasm');
module.exports = config;
```
