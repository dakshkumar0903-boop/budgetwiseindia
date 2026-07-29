import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WalletType = "cash" | "bank" | "upi";
export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
}

export type TxnKind = "income" | "expense";
export interface Transaction {
  id: string;
  kind: TxnKind;
  amount: number;
  date: string; // ISO date (YYYY-MM-DD)
  category: string;
  walletId: string;
  notes?: string;
  createdAt: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  category: string;
  target: number;
  saved: number;
  createdAt: number;
}

export interface Settings {
  dailyBudget: number;
  monthlyBudget: number;
  theme: "light" | "dark";
  pinEnabled: boolean;
  pinHash: string;
  pinSalt: string;
  currentMonth: string; // YYYY-MM
}

export const DEFAULT_EXPENSE_CATEGORIES = [
  "Food", "Groceries", "Milk", "Vegetables", "Restaurant", "Tea & Snacks",
  "Rent", "Electricity", "Water Bill", "Gas Cylinder", "Internet", "Mobile Recharge",
  "Transport", "Fuel", "Metro", "Bus", "Auto", "Medical", "Medicine", "Doctor",
  "Education", "Books", "Shopping", "Clothes", "Electronics", "Home", "Repair",
  "Entertainment", "Movies", "OTT", "Travel", "Investment", "Emergency",
  "Loan EMI", "Credit Card", "Charity", "Kids", "Personal Care", "Other",
];

export const DEFAULT_INCOME_CATEGORIES = [
  "Salary", "Bonus", "Gift", "Freelancing", "Business", "Refund",
  "Interest", "Rent Received", "Scholarship", "Government Benefit", "Cash Received", "Other",
];

export const DEFAULT_SAVINGS_CATEGORIES = [
  "Emergency Fund", "Bank Savings", "Cash Savings", "Fixed Deposit",
  "Gold", "Mutual Funds", "Stocks", "PPF", "Other",
];

interface BudgetlyState {
  wallets: Wallet[];
  txns: Transaction[];
  goals: SavingsGoal[];
  expenseCategories: string[];
  incomeCategories: string[];
  savingsCategories: string[];
  settings: Settings;
  hydrated: boolean;

  addWallet: (w: Omit<Wallet, "id">) => void;
  updateWallet: (id: string, patch: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;

  addTxn: (t: Omit<Transaction, "id" | "createdAt">) => void;
  deleteTxn: (id: string) => void;

  addGoal: (g: Omit<SavingsGoal, "id" | "createdAt" | "saved">) => void;
  addToGoal: (id: string, amt: number) => void;
  deleteGoal: (id: string) => void;

  addCategory: (kind: "expense" | "income" | "savings", name: string) => void;
  removeCategory: (kind: "expense" | "income" | "savings", name: string) => void;

  setSettings: (patch: Partial<Settings>) => void;
  startNewMonth: () => void;
  resetAll: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

const seedWallets: Wallet[] = [
  { id: uid(), name: "Cash", type: "cash", balance: 2000 },
  { id: uid(), name: "SBI Bank", type: "bank", balance: 18000 },
  { id: uid(), name: "HDFC Bank", type: "bank", balance: 7500 },
  { id: uid(), name: "UPI", type: "upi", balance: 1500 },
];

export const useStore = create<BudgetlyState>()(
  persist(
    (set, get) => ({
      wallets: seedWallets,
      txns: [],
      goals: [],
      expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
      incomeCategories: DEFAULT_INCOME_CATEGORIES,
      savingsCategories: DEFAULT_SAVINGS_CATEGORIES,
      settings: {
        dailyBudget: 500,
        monthlyBudget: 20000,
        theme: "light",
        pinEnabled: false,
        pinHash: "",
        pinSalt: "",
        currentMonth: new Date().toISOString().slice(0, 7),
      },
      hydrated: false,

      addWallet: (w) => set((s) => ({ wallets: [...s.wallets, { ...w, id: uid() }] })),
      updateWallet: (id, patch) =>
        set((s) => ({ wallets: s.wallets.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
      deleteWallet: (id) => set((s) => ({ wallets: s.wallets.filter((w) => w.id !== id) })),

      addTxn: (t) => {
        const txn: Transaction = { ...t, id: uid(), createdAt: Date.now() };
        set((s) => ({
          txns: [txn, ...s.txns],
          wallets: s.wallets.map((w) =>
            w.id === t.walletId
              ? { ...w, balance: w.balance + (t.kind === "income" ? t.amount : -t.amount) }
              : w
          ),
        }));
      },
      deleteTxn: (id) => {
        const t = get().txns.find((x) => x.id === id);
        if (!t) return;
        set((s) => ({
          txns: s.txns.filter((x) => x.id !== id),
          wallets: s.wallets.map((w) =>
            w.id === t.walletId
              ? { ...w, balance: w.balance - (t.kind === "income" ? t.amount : -t.amount) }
              : w
          ),
        }));
      },

      addGoal: (g) =>
        set((s) => ({
          goals: [...s.goals, { ...g, id: uid(), saved: 0, createdAt: Date.now() }],
        })),
      addToGoal: (id, amt) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, saved: g.saved + amt } : g)),
        })),
      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      addCategory: (kind, name) =>
        set((s) => {
          const key = `${kind}Categories` as const;
          const list = kind === "expense" ? s.expenseCategories : kind === "income" ? s.incomeCategories : s.savingsCategories;
          if (list.includes(name)) return s;
          return { [key]: [...list, name] } as any;
        }),
      removeCategory: (kind, name) =>
        set((s) => {
          const key = `${kind}Categories` as const;
          const list = kind === "expense" ? s.expenseCategories : kind === "income" ? s.incomeCategories : s.savingsCategories;
          return { [key]: list.filter((n) => n !== name) } as any;
        }),

      setSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      startNewMonth: () => set((s) => ({ settings: { ...s.settings, currentMonth: new Date().toISOString().slice(0, 7) } })),
      resetAll: () =>
        set(() => ({
          wallets: seedWallets,
          txns: [],
          goals: [],
          expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
          incomeCategories: DEFAULT_INCOME_CATEGORIES,
          savingsCategories: DEFAULT_SAVINGS_CATEGORIES,
        })),
    }),
    {
      name: "budgetly-v1",
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      },
    }
  )
);