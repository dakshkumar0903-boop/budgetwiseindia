import { createFileRoute, Link } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { fmtINR, isToday, isThisMonth } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { AddTxnDialog } from "@/components/AddTxnDialog";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ArrowDownRight, ArrowUpRight, TrendingUp, Wallet as WalletIcon } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BudgetWise India — Smart Finance for Indian Families" },
      { name: "description", content: "Track income, expenses, wallets, budgets and savings in Indian Rupees. Offline-first, private, and beautifully simple." },
      { property: "og:title", content: "BudgetWise India — Smart Finance for Indian Families" },
      { property: "og:description", content: "Track income, expenses, wallets, budgets and savings in Indian Rupees. Offline-first, private, and beautifully simple." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const { txns, wallets, settings, goals } = useStore();
  const totalMoney = wallets.reduce((s, w) => s + w.balance, 0);
  const monthTxns = txns.filter((t) => isThisMonth(t.date));
  const income = monthTxns.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
  const expense = monthTxns.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
  const savings = goals.reduce((s, g) => s + g.saved, 0);
  const remaining = income - expense;
  const todayExp = txns.filter((t) => t.kind === "expense" && isToday(t.date)).reduce((s, t) => s + t.amount, 0);
  const dailyPct = settings.dailyBudget ? Math.min(100, (todayExp / settings.dailyBudget) * 100) : 0;
  const monthlyPct = settings.monthlyBudget ? Math.min(100, (expense / settings.monthlyBudget) * 100) : 0;
  const recent = txns.slice(0, 5);

  return (
    <AppShell>
      <header className="mb-6 pt-2">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">BudgetWise India</p>
        <h1 className="text-2xl font-bold mt-1">Spend wisely 👋</h1>
      </header>

      <div className="bg-gradient-primary rounded-3xl p-6 shadow-soft text-primary-foreground relative overflow-hidden">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="relative">
          <p className="text-sm opacity-80">Total money available</p>
          <p className="text-4xl font-bold mt-1 tracking-tight">{fmtINR(totalMoney)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <MiniStat icon={<ArrowUpRight className="h-4 w-4" />} label="Income" value={fmtINR(income)} />
            <MiniStat icon={<ArrowDownRight className="h-4 w-4" />} label="Expense" value={fmtINR(expense)} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <StatCard tone="income" label="Savings" value={fmtINR(savings)} icon={<TrendingUp className="h-5 w-5" />} />
        <StatCard tone="secondary" label="Remaining" value={fmtINR(remaining)} icon={<WalletIcon className="h-5 w-5" />} />
      </div>

      <Card className="mt-4 p-5 rounded-2xl shadow-card">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Today's budget</p>
          <p className="text-sm text-muted-foreground">{fmtINR(todayExp)} / {fmtINR(settings.dailyBudget)}</p>
        </div>
        <Progress value={dailyPct} className="mt-3 h-2" />
        {todayExp > settings.dailyBudget && settings.dailyBudget > 0 && (
          <p className="mt-2 text-xs text-expense font-medium">Over by {fmtINR(todayExp - settings.dailyBudget)}</p>
        )}
        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm font-medium">This month</p>
          <p className="text-sm text-muted-foreground">{fmtINR(expense)} / {fmtINR(settings.monthlyBudget)}</p>
        </div>
        <Progress value={monthlyPct} className="mt-3 h-2" />
        <p className="mt-2 text-xs text-muted-foreground">{monthlyPct.toFixed(0)}% used</p>
      </Card>

      <section className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">Recent transactions</h2>
          <Link to="/transactions" className="text-xs text-primary font-medium">See all</Link>
        </div>
        {recent.length === 0 ? (
          <Card className="p-6 text-center rounded-2xl shadow-card">
            <p className="text-sm text-muted-foreground">No transactions yet. Tap + to add one.</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {recent.map((t) => {
              const w = wallets.find((x) => x.id === t.walletId);
              return (
                <Card key={t.id} className="p-4 rounded-2xl shadow-card flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${t.kind === "income" ? "bg-income/15 text-income" : "bg-expense/15 text-expense"}`}>
                      {t.kind === "income" ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{t.category}</p>
                      <p className="text-xs text-muted-foreground truncate">{w?.name ?? "—"}</p>
                    </div>
                  </div>
                  <p className={`font-semibold ${t.kind === "income" ? "text-income" : "text-expense"}`}>
                    {t.kind === "income" ? "+" : "-"}{fmtINR(t.amount)}
                  </p>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <AddTxnDialog />
    </AppShell>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/15 backdrop-blur px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-xs opacity-80">{icon}{label}</div>
      <p className="font-semibold mt-0.5">{value}</p>
    </div>
  );
}

function StatCard({ tone, label, value, icon }: { tone: "income" | "secondary"; label: string; value: string; icon: React.ReactNode }) {
  const bg = tone === "income" ? "bg-gradient-income" : "bg-gradient-savings";
  return (
    <div className={`${bg} rounded-2xl p-4 shadow-card text-primary-foreground`}>
      <div className="flex items-center gap-1.5 text-xs opacity-90">{icon}<span>{label}</span></div>
      <p className="font-bold text-lg mt-1">{value}</p>
    </div>
  );
}
