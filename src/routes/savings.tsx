import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { fmtINR } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, PartyPopper } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/savings")({
  head: () => ({ meta: [
    { title: "Savings Goals — BudgetWise India" },
    { name: "description", content: "Create personal savings goals and track progress in BudgetWise India." },
    { property: "og:title", content: "Savings Goals — BudgetWise India" },
    { property: "og:description", content: "Create personal savings goals and track progress in BudgetWise India." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Savings,
});

function Savings() {
  const { goals, savingsCategories, addGoal, addToGoal, deleteGoal } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Emergency Fund");
  const [target, setTarget] = useState("");

  const submit = () => {
    if (!name.trim() || !target) return toast.error("Fill all fields");
    addGoal({ name: name.trim(), category, target: parseFloat(target) });
    toast.success("Goal created");
    setName(""); setTarget(""); setOpen(false);
  };

  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Savings goals</h1>
      <p className="text-sm text-muted-foreground">Save for what matters</p>

      <div className="bg-gradient-income rounded-3xl p-6 mt-4 shadow-soft text-primary-foreground">
        <p className="text-sm opacity-90">Total saved</p>
        <p className="text-3xl font-bold mt-1">{fmtINR(totalSaved)}</p>
        <p className="text-xs opacity-80 mt-1">Across {goals.length} goal{goals.length === 1 ? "" : "s"}</p>
      </div>

      <div className="mt-4 space-y-3">
        {goals.length === 0 && (
          <Card className="p-6 text-center text-sm text-muted-foreground rounded-2xl shadow-card">No goals yet. Add one below.</Card>
        )}
        {goals.map((g) => {
          const pct = Math.min(100, (g.saved / g.target) * 100);
          const done = g.saved >= g.target;
          return (
            <Card key={g.id} className="p-5 rounded-2xl shadow-card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{g.category}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => deleteGoal(g.id)} className="text-muted-foreground">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="mt-3 flex justify-between text-sm">
                <span className="font-medium text-income">{fmtINR(g.saved)}</span>
                <span className="text-muted-foreground">of {fmtINR(g.target)}</span>
              </div>
              <Progress value={pct} className="mt-2 h-2" />
              <div className="mt-2 flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{pct.toFixed(0)}%</p>
                {done ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-income"><PartyPopper className="h-3.5 w-3.5" /> Goal completed!</span>
                ) : (
                  <QuickAdd onAdd={(amt) => { addToGoal(g.id, amt); toast.success(`Added ${fmtINR(amt)}`); }} />
                )}
              </div>
            </Card>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="mt-4 w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> New goal
          </Button>
        </DialogTrigger>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>New savings goal</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div><Label>Goal name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bike" /></div>
            <div>
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{savingsCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Target amount (₹)</Label><Input type="number" value={target} onChange={(e) => setTarget(e.target.value)} /></div>
            <Button onClick={submit} className="w-full bg-gradient-primary text-primary-foreground h-12 rounded-xl">Save goal</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function QuickAdd({ onAdd }: { onAdd: (amt: number) => void }) {
  const [v, setV] = useState("");
  return (
    <div className="flex items-center gap-1.5">
      <Input value={v} onChange={(e) => setV(e.target.value)} type="number" placeholder="₹" className="h-8 w-20 text-sm" />
      <Button size="sm" className="h-8 bg-income/15 hover:bg-income/25 text-income" variant="ghost" onClick={() => { const a = parseFloat(v); if (a > 0) { onAdd(a); setV(""); } }}>
        Add
      </Button>
    </div>
  );
}