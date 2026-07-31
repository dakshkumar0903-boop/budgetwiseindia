import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from "@/lib/store";
import { todayISO } from "@/lib/format";
import { toast } from "sonner";
import { Plus } from "lucide-react";

const WALLET_EMOJI: Record<string, string> = { cash: "💸", upi: "📱", bank: "🏦", other: "📦" };

export function AddTxnDialog({ trigger, defaultKind = "expense" }: { trigger?: React.ReactNode; defaultKind?: "income" | "expense" }) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"income" | "expense">(defaultKind);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [category, setCategory] = useState("");
  const [walletId, setWalletId] = useState("");
  const [notes, setNotes] = useState("");

  const wallets = useStore((s) => s.wallets);
  const expenseCategories = useStore((s) => s.expenseCategories);
  const incomeCategories = useStore((s) => s.incomeCategories);
  const addTxn = useStore((s) => s.addTxn);
  const cats = kind === "expense" ? expenseCategories : incomeCategories;

  const submit = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid amount");
    if (!category) return toast.error("Pick a category");
    if (!walletId) return toast.error("Select a wallet");
    if (!date) return toast.error("Pick a date");
    await addTxn({ kind, amount: amt, date, category, walletId, notes: notes.trim() || undefined });
    toast.success(`${kind === "income" ? "Income" : "Expense"} added`);
    setAmount(""); setCategory(""); setNotes(""); setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="lg" className="bg-gradient-primary text-primary-foreground shadow-soft rounded-full h-14 w-14 p-0 fixed bottom-24 right-4 z-30">
            <Plus className="h-6 w-6" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="rounded-2xl animate-in fade-in zoom-in-95 duration-200">
        <DialogHeader><DialogTitle>Add Transaction</DialogTitle></DialogHeader>
        <Tabs value={kind} onValueChange={(v) => setKind(v as any)}>
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="expense" className="data-[state=active]:bg-expense/10 data-[state=active]:text-expense">Expense</TabsTrigger>
            <TabsTrigger value="income" className="data-[state=active]:bg-income/10 data-[state=active]:text-income">Income</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="space-y-3">
          <div>
            <Label>Amount (₹)</Label>
            <Input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" className="text-2xl font-bold h-14" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <Label>Wallet</Label>
              <Select value={walletId} onValueChange={setWalletId}>
                <SelectTrigger className="rounded-xl"><SelectValue placeholder="Select wallet" /></SelectTrigger>
                <SelectContent className="rounded-xl max-h-64 bg-popover">
                  {wallets.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-muted-foreground">No wallets yet</div>
                  ) : (
                    wallets.map((w) => (
                      <SelectItem key={w.id} value={w.id}>
                        <span className="mr-1.5">{WALLET_EMOJI[w.type] ?? "📦"}</span>{w.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Pick a category" /></SelectTrigger>
              <SelectContent className="max-h-64 rounded-xl bg-popover">
                {cats.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Notes (optional)</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
          </div>
          <Button onClick={submit} className="w-full bg-gradient-primary text-primary-foreground h-12 rounded-xl">Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}