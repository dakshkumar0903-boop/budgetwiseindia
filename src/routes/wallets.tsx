import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useStore, type WalletType } from "@/lib/store";
import { fmtINR } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Banknote, Landmark, Smartphone, Package, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/wallets")({
  head: () => ({ meta: [
    { title: "Wallets — BudgetWise India" },
    { name: "description", content: "Manage your cash, bank accounts and UPI balances in BudgetWise India." },
    { property: "og:title", content: "Wallets — BudgetWise India" },
    { property: "og:description", content: "Manage your cash, bank accounts and UPI balances in BudgetWise India." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Wallets,
});

const iconFor = (t: WalletType) => (t === "cash" ? Banknote : t === "bank" ? Landmark : t === "upi" ? Smartphone : Package);

function Wallets() {
  const { wallets, addWallet, deleteWallet } = useStore();
  const total = wallets.reduce((s, w) => s + w.balance, 0);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<WalletType>("bank");
  const [balance, setBalance] = useState("");

  const submit = () => {
    if (!name.trim()) return toast.error("Enter a name");
    addWallet({ name: name.trim(), type, balance: parseFloat(balance) || 0 });
    toast.success("Wallet added");
    setName(""); setBalance(""); setOpen(false);
  };

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Wallets</h1>
      <p className="text-sm text-muted-foreground">Cash, bank & UPI balances</p>

      <div className="bg-gradient-savings rounded-3xl p-6 mt-4 shadow-soft text-primary-foreground">
        <p className="text-sm opacity-80">Total across wallets</p>
        <p className="text-3xl font-bold mt-1">{fmtINR(total)}</p>
      </div>

      <div className="mt-4 space-y-2">
        {wallets.map((w) => {
          const Icon = iconFor(w.type);
          return (
            <Card key={w.id} className="p-4 rounded-2xl shadow-card flex items-center gap-3">
              <div className="h-11 w-11 rounded-full bg-accent text-accent-foreground flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{w.name}</p>
                <p className="text-xs text-muted-foreground capitalize">{w.type}</p>
              </div>
              <p className="font-semibold">{fmtINR(w.balance)}</p>
              <Button variant="ghost" size="sm" onClick={() => deleteWallet(w.id)} className="text-muted-foreground">
                <Trash2 className="h-4 w-4" />
              </Button>
            </Card>
          );
        })}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button className="mt-4 w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
            <Plus className="h-4 w-4 mr-1" /> Add wallet
          </Button>
        </DialogTrigger>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>New wallet</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. ICICI Bank" />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as WalletType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl bg-popover">
                  <SelectItem value="cash">💸 Cash</SelectItem>
                  <SelectItem value="upi">📱 UPI</SelectItem>
                  <SelectItem value="bank">🏦 Bank / Debit / Credit Card</SelectItem>
                  <SelectItem value="other">📦 Others</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Starting balance (₹)</Label>
              <Input type="number" value={balance} onChange={(e) => setBalance(e.target.value)} placeholder="0" />
            </div>
            <Button onClick={submit} className="w-full bg-gradient-primary text-primary-foreground h-12 rounded-xl">Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}