import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { fmtINR, fmtDate } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { AddTxnDialog } from "@/components/AddTxnDialog";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownRight, Search, Trash2 } from "lucide-react";

export const Route = createFileRoute("/transactions")({
  head: () => ({ meta: [
    { title: "Transactions — BudgetWise India" },
    { name: "description", content: "Review and search your BudgetWise India income and expense records." },
    { property: "og:title", content: "Transactions — BudgetWise India" },
    { property: "og:description", content: "Review and search your BudgetWise India income and expense records." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Txns,
});

function Txns() {
  const { txns, wallets, deleteTxn } = useStore();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");

  const filtered = useMemo(() => {
    return txns.filter((t) => {
      if (tab !== "all" && t.kind !== tab) return false;
      if (!q) return true;
      const w = wallets.find((x) => x.id === t.walletId);
      const s = q.toLowerCase();
      return t.category.toLowerCase().includes(s) || (t.notes ?? "").toLowerCase().includes(s) || !!w?.name.toLowerCase().includes(s);
    });
  }, [txns, q, tab, wallets]);

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Transactions</h1>
      <p className="text-sm text-muted-foreground">All your money movements</p>

      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search category, wallet, notes…" className="pl-9 rounded-xl h-11" />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-3">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="income">Income</TabsTrigger>
          <TabsTrigger value="expense">Expense</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4 space-y-2">
          {filtered.length === 0 ? (
            <Card className="p-6 text-center text-sm text-muted-foreground rounded-2xl shadow-card">No transactions.</Card>
          ) : (
            filtered.map((t) => {
              const w = wallets.find((x) => x.id === t.walletId);
              return (
                <Card key={t.id} className="p-4 rounded-2xl shadow-card flex items-center gap-3">
                  <div className={`h-11 w-11 rounded-full flex items-center justify-center shrink-0 ${t.kind === "income" ? "bg-income/15 text-income" : "bg-expense/15 text-expense"}`}>
                    {t.kind === "income" ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownRight className="h-5 w-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{t.category}</p>
                    <p className="text-xs text-muted-foreground truncate">{w?.name ?? "—"} · {fmtDate(t.date)}{t.notes ? ` · ${t.notes}` : ""}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${t.kind === "income" ? "text-income" : "text-expense"}`}>{t.kind === "income" ? "+" : "-"}{fmtINR(t.amount)}</p>
                    <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground" onClick={() => deleteTxn(t.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </TabsContent>
      </Tabs>

      <AddTxnDialog />
    </AppShell>
  );
}