import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { fmtINR, monthKey } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line } from "recharts";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [
    { title: "Reports & Insights — BudgetWise India" },
    { name: "description", content: "Review your BudgetWise India income, expenses, savings rate and spending trends." },
    { property: "og:title", content: "Reports & Insights — BudgetWise India" },
    { property: "og:description", content: "Review your BudgetWise India income, expenses, savings rate and spending trends." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Reports,
});

const CHART_COLORS = ["oklch(0.55 0.24 295)", "oklch(0.6 0.18 250)", "oklch(0.65 0.17 155)", "oklch(0.62 0.22 25)", "oklch(0.72 0.19 60)", "oklch(0.7 0.15 320)"];

function Reports() {
  const { txns } = useStore();
  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthTxns = txns.filter((t) => monthKey(t.date) === thisMonth);

  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    monthTxns.filter((t) => t.kind === "expense").forEach((t) => m.set(t.category, (m.get(t.category) ?? 0) + t.amount));
    return Array.from(m.entries()).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [monthTxns]);

  const byMonth = useMemo(() => {
    const m = new Map<string, { income: number; expense: number }>();
    txns.forEach((t) => {
      const k = monthKey(t.date);
      const cur = m.get(k) ?? { income: 0, expense: 0 };
      cur[t.kind] += t.amount;
      m.set(k, cur);
    });
    return Array.from(m.entries()).sort(([a], [b]) => a.localeCompare(b)).slice(-6).map(([k, v]) => ({ month: k.slice(5), ...v }));
  }, [txns]);

  const totalExpense = monthTxns.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
  const totalIncome = monthTxns.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
  const topCat = byCat[0];
  const savingsRate = totalIncome ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const avgDaily = totalExpense / Math.max(1, new Date().getDate());

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Reports</h1>
      <p className="text-sm text-muted-foreground">Understand where your money goes</p>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <InsightCard label="Top category" value={topCat?.name ?? "—"} sub={topCat ? fmtINR(topCat.value) : ""} />
        <InsightCard label="Avg daily spend" value={fmtINR(avgDaily)} sub="this month" />
        <InsightCard label="Savings rate" value={`${savingsRate.toFixed(0)}%`} sub="income kept" />
        <InsightCard label="Largest expense" value={fmtINR(Math.max(0, ...monthTxns.filter((t) => t.kind === "expense").map((t) => t.amount)))} sub="single txn" />
      </div>

      <Card className="mt-4 p-5 rounded-2xl shadow-card">
        <p className="font-semibold mb-3">Expenses by category</p>
        {byCat.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No expenses yet.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
                  {byCat.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => fmtINR(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-3 space-y-1.5">
          {byCat.slice(0, 5).map((c, i) => (
            <div key={c.name} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                <span>{c.name}</span>
              </div>
              <span className="font-medium">{fmtINR(c.value)}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4 p-5 rounded-2xl shadow-card">
        <p className="font-semibold mb-3">Income vs expenses</p>
        {byMonth.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Not enough data.</p>
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={byMonth}>
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v: number) => fmtINR(v)} />
                <Bar dataKey="income" fill="oklch(0.65 0.17 155)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" fill="oklch(0.62 0.22 25)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card className="mt-4 p-5 rounded-2xl shadow-card">
        <p className="font-semibold mb-3">Spending trend</p>
        {byMonth.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">No data yet.</p>
        ) : (
          <div className="h-48">
            <ResponsiveContainer>
              <LineChart data={byMonth}>
                <XAxis dataKey="month" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip formatter={(v: number) => fmtINR(v)} />
                <Line type="monotone" dataKey="expense" stroke="oklch(0.55 0.24 295)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </AppShell>
  );
}

function InsightCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card className="p-4 rounded-2xl shadow-card">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-bold text-lg mt-0.5 truncate">{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </Card>
  );
}