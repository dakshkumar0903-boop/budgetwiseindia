import { create } from "zustand";
import { supabase } from "@/integrations/supabase/client";

export type WalletType = "cash" | "bank" | "upi" | "other";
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
  receiptUrl?: string;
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
  monthlyBudget: number;
  theme: "light" | "dark";
  pinEnabled: boolean;
  pinHash: string;
  pinSalt: string;
  currentMonth: string; // YYYY-MM
}

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  currency: string;
  onboarded: boolean;
  createdAt: string;
}

export interface Loan {
  id: string;
  lender: string;
  amount: number;
  dateTaken: string;
  duration?: string;
  interest?: string;
  reason?: string;
  createdAt: number;
}

export interface LoanRepayment {
  id: string;
  loanId: string;
  amount: number;
  date: string;
  notes?: string;
  createdAt: number;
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
  userId: string | null;
  profile: Profile | null;
  loading: boolean;
  wallets: Wallet[];
  txns: Transaction[];
  goals: SavingsGoal[];
  loans: Loan[];
  repayments: LoanRepayment[];
  expenseCategories: string[];
  incomeCategories: string[];
  savingsCategories: string[];
  settings: Settings;
  hydrated: boolean;

  loadAll: (userId: string) => Promise<void>;
  subscribeRealtime: (userId: string) => () => void;
  clear: () => void;

  addWallet: (w: Omit<Wallet, "id">) => Promise<void>;
  updateWallet: (id: string, patch: Partial<Wallet>) => Promise<void>;
  deleteWallet: (id: string) => Promise<void>;

  addTxn: (t: Omit<Transaction, "id" | "createdAt">) => Promise<void>;
  updateTxn: (id: string, patch: Partial<Omit<Transaction, "id" | "createdAt">>) => Promise<void>;
  deleteTxn: (id: string) => Promise<void>;

  addLoan: (l: Omit<Loan, "id" | "createdAt">) => Promise<void>;
  updateLoan: (id: string, patch: Partial<Omit<Loan, "id" | "createdAt">>) => Promise<void>;
  deleteLoan: (id: string) => Promise<void>;
  addRepayment: (r: Omit<LoanRepayment, "id" | "createdAt">) => Promise<void>;
  deleteRepayment: (id: string) => Promise<void>;

  addGoal: (g: Omit<SavingsGoal, "id" | "createdAt" | "saved">) => Promise<void>;
  addToGoal: (id: string, amt: number) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;

  addCategory: (kind: "expense" | "income" | "savings", name: string) => Promise<void>;
  removeCategory: (kind: "expense" | "income" | "savings", name: string) => Promise<void>;

  setSettings: (patch: Partial<Settings>) => Promise<void>;
  setProfile: (patch: Partial<Pick<Profile, "fullName" | "avatarUrl" | "currency" | "onboarded">>) => Promise<void>;
  startNewMonth: () => void;
  resetAll: () => Promise<void>;
}

const defaultSettings: Settings = {
  monthlyBudget: 20000,
  theme: "light",
  pinEnabled: false,
  pinHash: "",
  pinSalt: "",
  currentMonth: new Date().toISOString().slice(0, 7),
};

const mapWallet = (r: any): Wallet => ({ id: r.id, name: r.name, type: r.type as WalletType, balance: Number(r.balance) });
const mapTxn = (r: any): Transaction => ({
  id: r.id,
  kind: r.kind as TxnKind,
  amount: Number(r.amount),
  date: r.date,
  category: r.category,
  walletId: r.wallet_id ?? "",
  notes: r.notes ?? undefined,
  receiptUrl: r.receipt_url ?? undefined,
  createdAt: new Date(r.created_at).getTime(),
});
const mapGoal = (r: any): SavingsGoal => ({
  id: r.id, name: r.name, category: r.category,
  target: Number(r.target), saved: Number(r.saved),
  createdAt: new Date(r.created_at).getTime(),
});
const mapLoan = (r: any): Loan => ({
  id: r.id, lender: r.lender, amount: Number(r.amount), dateTaken: r.date_taken,
  duration: r.duration ?? undefined, interest: r.interest ?? undefined,
  reason: r.reason ?? undefined, createdAt: new Date(r.created_at).getTime(),
});
const mapRepayment = (r: any): LoanRepayment => ({
  id: r.id, loanId: r.loan_id, amount: Number(r.amount), date: r.date,
  notes: r.notes ?? undefined, createdAt: new Date(r.created_at).getTime(),
});

export const useStore = create<BudgetlyState>()((set, get) => ({
  userId: null,
  profile: null,
  loading: true,
  wallets: [],
  txns: [],
  goals: [],
  loans: [],
  repayments: [],
  expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
  incomeCategories: DEFAULT_INCOME_CATEGORIES,
  savingsCategories: DEFAULT_SAVINGS_CATEGORIES,
  settings: defaultSettings,
  hydrated: false,

  clear: () =>
    set({
      userId: null, profile: null, loading: false, wallets: [], txns: [], goals: [],
      loans: [], repayments: [],
      expenseCategories: DEFAULT_EXPENSE_CATEGORIES,
      incomeCategories: DEFAULT_INCOME_CATEGORIES,
      savingsCategories: DEFAULT_SAVINGS_CATEGORIES,
      settings: defaultSettings, hydrated: true,
    }),

  loadAll: async (userId) => {
    set({ userId, loading: true });
    const [p, w, t, g, c, l, rp] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("wallets").select("*").order("created_at"),
      supabase.from("transactions").select("*").order("date", { ascending: false }).order("created_at", { ascending: false }).limit(1000),
      supabase.from("goals").select("*").order("created_at"),
      supabase.from("categories").select("*"),
      supabase.from("loans").select("*").order("date_taken", { ascending: false }),
      supabase.from("loan_repayments").select("*").order("date", { ascending: false }),
    ]);

    const prof: any = p.data;
    const custom = (c.data ?? []) as any[];
    const merge = (kind: string, base: string[]) => {
      const hidden = custom.filter((x) => x.kind === kind && x.hidden).map((x) => x.name);
      const extra = custom.filter((x) => x.kind === kind && !x.hidden).map((x) => x.name);
      return [...base.filter((n) => !hidden.includes(n)), ...extra.filter((n) => !base.includes(n))];
    };

    set({
      loading: false,
      hydrated: true,
      profile: prof
        ? {
            id: prof.id, fullName: prof.full_name, email: prof.email,
            avatarUrl: prof.avatar_url, currency: prof.currency,
            onboarded: prof.onboarded, createdAt: prof.created_at,
          }
        : null,
      settings: prof
        ? {
            monthlyBudget: Number(prof.monthly_budget),
            theme: prof.theme === "dark" ? "dark" : "light",
            pinEnabled: prof.pin_enabled,
            pinHash: prof.pin_hash ?? "",
            pinSalt: prof.pin_salt ?? "",
            currentMonth: new Date().toISOString().slice(0, 7),
          }
        : defaultSettings,
      wallets: (w.data ?? []).map(mapWallet),
      txns: (t.data ?? []).map(mapTxn),
      goals: (g.data ?? []).map(mapGoal),
      loans: (l.data ?? []).map(mapLoan),
      repayments: (rp.data ?? []).map(mapRepayment),
      expenseCategories: merge("expense", DEFAULT_EXPENSE_CATEGORIES),
      incomeCategories: merge("income", DEFAULT_INCOME_CATEGORIES),
      savingsCategories: merge("savings", DEFAULT_SAVINGS_CATEGORIES),
    });
  },

  subscribeRealtime: (userId) => {
    const refresh = () => get().loadAll(userId);
    const channel = supabase
      .channel(`budgetwise-${userId}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "wallets", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "goals", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "loans", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "loan_repayments", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "categories", filter: `user_id=eq.${userId}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "profiles", filter: `id=eq.${userId}` }, refresh)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  },

  addWallet: async (w) => {
    const userId = get().userId;
    if (!userId) return;
    const { data } = await supabase.from("wallets").insert({ user_id: userId, name: w.name, type: w.type, balance: w.balance }).select().single();
    if (data) set((s) => ({ wallets: [...s.wallets, mapWallet(data)] }));
  },
  updateWallet: async (id, patch) => {
    set((s) => ({ wallets: s.wallets.map((w) => (w.id === id ? { ...w, ...patch } : w)) }));
    await supabase.from("wallets").update({ name: patch.name, type: patch.type, balance: patch.balance }).eq("id", id);
  },
  deleteWallet: async (id) => {
    set((s) => ({ wallets: s.wallets.filter((w) => w.id !== id) }));
    await supabase.from("wallets").delete().eq("id", id);
  },

  addTxn: async (t) => {
    const userId = get().userId;
    if (!userId) return;
    const { data } = await supabase
      .from("transactions")
      .insert({
        user_id: userId, kind: t.kind, amount: t.amount, date: t.date,
        category: t.category, wallet_id: t.walletId || null,
        notes: t.notes ?? null, receipt_url: t.receiptUrl ?? null,
      })
      .select()
      .single();
    if (!data) return;
    const wallet = get().wallets.find((w) => w.id === t.walletId);
    if (wallet) {
      const balance = wallet.balance + (t.kind === "income" ? t.amount : -t.amount);
      await supabase.from("wallets").update({ balance }).eq("id", wallet.id);
      set((s) => ({ wallets: s.wallets.map((w) => (w.id === wallet.id ? { ...w, balance } : w)) }));
    }
    set((s) => ({ txns: [mapTxn(data), ...s.txns] }));
  },
  updateTxn: async (id, patch) => {
    const prev = get().txns.find((x) => x.id === id);
    if (!prev) return;
    const next = { ...prev, ...patch };
    const row: Record<string, any> = {};
    if (patch.kind !== undefined) row.kind = patch.kind;
    if (patch.amount !== undefined) row.amount = patch.amount;
    if (patch.date !== undefined) row.date = patch.date;
    if (patch.category !== undefined) row.category = patch.category;
    if (patch.walletId !== undefined) row.wallet_id = patch.walletId || null;
    if (patch.notes !== undefined) row.notes = patch.notes ?? null;
    if (patch.receiptUrl !== undefined) row.receipt_url = patch.receiptUrl ?? null;
    set((s) => ({ txns: s.txns.map((x) => (x.id === id ? next : x)) }));
    await supabase.from("transactions").update(row as never).eq("id", id);

    // re-apply wallet balance deltas
    const signed = (t: Transaction) => (t.kind === "income" ? t.amount : -t.amount);
    const deltas = new Map<string, number>();
    if (prev.walletId) deltas.set(prev.walletId, (deltas.get(prev.walletId) ?? 0) - signed(prev));
    if (next.walletId) deltas.set(next.walletId, (deltas.get(next.walletId) ?? 0) + signed(next));
    for (const [wid, delta] of deltas) {
      if (!delta) continue;
      const wallet = get().wallets.find((w) => w.id === wid);
      if (!wallet) continue;
      const balance = wallet.balance + delta;
      await supabase.from("wallets").update({ balance }).eq("id", wid);
      set((s) => ({ wallets: s.wallets.map((w) => (w.id === wid ? { ...w, balance } : w)) }));
    }
  },

  addLoan: async (l) => {
    const userId = get().userId;
    if (!userId) return;
    const { data } = await supabase.from("loans").insert({
      user_id: userId, lender: l.lender, amount: l.amount, date_taken: l.dateTaken,
      duration: l.duration ?? null, interest: l.interest ?? null, reason: l.reason ?? null,
    }).select().single();
    if (data) set((s) => ({ loans: [mapLoan(data), ...s.loans] }));
  },
  updateLoan: async (id, patch) => {
    set((s) => ({ loans: s.loans.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
    const row: Record<string, any> = {};
    if (patch.lender !== undefined) row.lender = patch.lender;
    if (patch.amount !== undefined) row.amount = patch.amount;
    if (patch.dateTaken !== undefined) row.date_taken = patch.dateTaken;
    if (patch.duration !== undefined) row.duration = patch.duration ?? null;
    if (patch.interest !== undefined) row.interest = patch.interest ?? null;
    if (patch.reason !== undefined) row.reason = patch.reason ?? null;
    if (Object.keys(row).length) await supabase.from("loans").update(row as never).eq("id", id);
  },
  deleteLoan: async (id) => {
    set((s) => ({ loans: s.loans.filter((l) => l.id !== id), repayments: s.repayments.filter((r) => r.loanId !== id) }));
    await supabase.from("loans").delete().eq("id", id);
  },
  addRepayment: async (r) => {
    const userId = get().userId;
    if (!userId) return;
    const { data } = await supabase.from("loan_repayments").insert({
      user_id: userId, loan_id: r.loanId, amount: r.amount, date: r.date, notes: r.notes ?? null,
    }).select().single();
    if (data) set((s) => ({ repayments: [mapRepayment(data), ...s.repayments] }));
  },
  deleteRepayment: async (id) => {
    set((s) => ({ repayments: s.repayments.filter((r) => r.id !== id) }));
    await supabase.from("loan_repayments").delete().eq("id", id);
  },

  deleteTxn: async (id) => {
    const t = get().txns.find((x) => x.id === id);
    if (!t) return;
    set((s) => ({ txns: s.txns.filter((x) => x.id !== id) }));
    await supabase.from("transactions").delete().eq("id", id);
    const wallet = get().wallets.find((w) => w.id === t.walletId);
    if (wallet) {
      const balance = wallet.balance - (t.kind === "income" ? t.amount : -t.amount);
      await supabase.from("wallets").update({ balance }).eq("id", wallet.id);
      set((s) => ({ wallets: s.wallets.map((w) => (w.id === wallet.id ? { ...w, balance } : w)) }));
    }
  },

  addGoal: async (g) => {
    const userId = get().userId;
    if (!userId) return;
    const { data } = await supabase.from("goals").insert({ user_id: userId, name: g.name, category: g.category, target: g.target }).select().single();
    if (data) set((s) => ({ goals: [...s.goals, mapGoal(data)] }));
  },
  addToGoal: async (id, amt) => {
    const g = get().goals.find((x) => x.id === id);
    if (!g) return;
    const saved = g.saved + amt;
    set((s) => ({ goals: s.goals.map((x) => (x.id === id ? { ...x, saved } : x)) }));
    await supabase.from("goals").update({ saved }).eq("id", id);
  },
  deleteGoal: async (id) => {
    set((s) => ({ goals: s.goals.filter((g) => g.id !== id) }));
    await supabase.from("goals").delete().eq("id", id);
  },

  addCategory: async (kind, name) => {
    const userId = get().userId;
    if (!userId) return;
    const key = `${kind}Categories` as "expenseCategories" | "incomeCategories" | "savingsCategories";
    const list = get()[key];
    if (list.includes(name)) return;
    set({ [key]: [...list, name] } as any);
    await supabase.from("categories").upsert({ user_id: userId, kind, name, hidden: false }, { onConflict: "user_id,kind,name" });
  },
  removeCategory: async (kind, name) => {
    const userId = get().userId;
    if (!userId) return;
    const key = `${kind}Categories` as "expenseCategories" | "incomeCategories" | "savingsCategories";
    set({ [key]: get()[key].filter((n) => n !== name) } as any);
    await supabase.from("categories").upsert({ user_id: userId, kind, name, hidden: true }, { onConflict: "user_id,kind,name" });
  },

  setSettings: async (patch) => {
    const userId = get().userId;
    set((s) => ({ settings: { ...s.settings, ...patch } }));
    if (!userId) return;
    const row: Record<string, any> = {};
    if (patch.monthlyBudget !== undefined) row.monthly_budget = patch.monthlyBudget;
    if (patch.theme !== undefined) row.theme = patch.theme;
    if (patch.pinEnabled !== undefined) row.pin_enabled = patch.pinEnabled;
    if (patch.pinHash !== undefined) row.pin_hash = patch.pinHash;
    if (patch.pinSalt !== undefined) row.pin_salt = patch.pinSalt;
    if (Object.keys(row).length) await supabase.from("profiles").update(row as never).eq("id", userId);
  },

  setProfile: async (patch) => {
    const userId = get().userId;
    if (!userId) return;
    set((s) => ({ profile: s.profile ? { ...s.profile, ...patch } : s.profile }));
    const row: Record<string, any> = {};
    if (patch.fullName !== undefined) row.full_name = patch.fullName;
    if (patch.avatarUrl !== undefined) row.avatar_url = patch.avatarUrl;
    if (patch.currency !== undefined) row.currency = patch.currency;
    if (patch.onboarded !== undefined) row.onboarded = patch.onboarded;
    if (Object.keys(row).length) await supabase.from("profiles").update(row as never).eq("id", userId);
  },

  startNewMonth: () => set((s) => ({ settings: { ...s.settings, currentMonth: new Date().toISOString().slice(0, 7) } })),

  resetAll: async () => {
    const userId = get().userId;
    if (!userId) return;
    await Promise.all([
      supabase.from("transactions").delete().eq("user_id", userId),
      supabase.from("goals").delete().eq("user_id", userId),
      supabase.from("categories").delete().eq("user_id", userId),
    ]);
    await supabase.from("wallets").update({ balance: 0 }).eq("user_id", userId);
    await get().loadAll(userId);
  },
}));