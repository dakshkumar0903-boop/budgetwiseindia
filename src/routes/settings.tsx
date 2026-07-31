import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download, Moon, Sun, RefreshCw, ShieldCheck, UserRound, ChevronRight, LogOut } from "lucide-react";
import { useState } from "react";
import { hashPin, randomSalt } from "@/lib/pin";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Budgetly" }, { name: "description", content: "Budgets, theme, PIN lock and data export." }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, setSettings, txns, wallets, goals, resetAll, startNewMonth } = useStore();
  const profile = useStore((s) => s.profile);
  const navigate = useNavigate();
  const [pinDraft, setPinDraft] = useState("");

  const savePin = async () => {
    if (pinDraft.length !== 4) { toast.error("Enter 4 digits"); return; }
    const salt = randomSalt();
    const hash = await hashPin(pinDraft, salt);
    setSettings({ pinHash: hash, pinSalt: salt });
    setPinDraft("");
    toast.success("PIN set");
  };

  const clearPin = () => {
    setSettings({ pinHash: "", pinSalt: "", pinEnabled: false });
    setPinDraft("");
    toast.success("PIN removed");
  };

  const exportCSV = () => {
    const rows = [["Date", "Kind", "Category", "Amount", "Wallet", "Notes"]];
    txns.forEach((t) => {
      const w = wallets.find((x) => x.id === t.walletId);
      rows.push([t.date, t.kind, t.category, String(t.amount), w?.name ?? "", (t.notes ?? "").replace(/,/g, " ")]);
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `budgetly-${Date.now()}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const exportJSON = () => {
    const data = { txns, wallets, goals, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `budgetly-backup-${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
    toast.success("Backup saved");
  };

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Settings</h1>
      <p className="text-sm text-muted-foreground">Personalise your BudgetWise India</p>

      <Link to="/profile" className="block mt-4">
        <Card className="p-4 rounded-2xl shadow-card flex items-center gap-3">
          <div className="h-11 w-11 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-semibold">
            {(profile?.fullName || profile?.email || "U").slice(0, 1).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{profile?.fullName || "Your profile"}</p>
            <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Card>
      </Link>

      <Card className="mt-4 p-5 rounded-2xl shadow-card space-y-4">
        <p className="font-semibold">Budgets</p>
        <div>
          <Label>Daily budget (₹)</Label>
          <Input type="number" value={settings.dailyBudget} onChange={(e) => setSettings({ dailyBudget: parseFloat(e.target.value) || 0 })} />
        </div>
        <div>
          <Label>Monthly budget (₹)</Label>
          <Input type="number" value={settings.monthlyBudget} onChange={(e) => setSettings({ monthlyBudget: parseFloat(e.target.value) || 0 })} />
        </div>
      </Card>

      <Card className="mt-4 p-5 rounded-2xl shadow-card space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings.theme === "dark" ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5 text-primary" />}
            <div>
              <p className="font-medium">Dark mode</p>
              <p className="text-xs text-muted-foreground">Switch between light and dark</p>
            </div>
          </div>
          <Switch checked={settings.theme === "dark"} onCheckedChange={(v) => setSettings({ theme: v ? "dark" : "light" })} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">App PIN lock</p>
              <p className="text-xs text-muted-foreground">Basic screen lock — data on this device is not encrypted</p>
            </div>
          </div>
          <Switch checked={settings.pinEnabled} onCheckedChange={(v) => setSettings({ pinEnabled: v })} />
        </div>
        {settings.pinEnabled && (
          <div className="space-y-2">
            <Label>{settings.pinHash ? "Change PIN (4 digits)" : "Set PIN (4 digits)"}</Label>
            <Input
              type="password"
              maxLength={4}
              value={pinDraft}
              onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
              inputMode="numeric"
              placeholder="••••"
            />
            <div className="flex gap-2">
              <Button onClick={savePin} className="rounded-xl">{settings.pinHash ? "Update PIN" : "Save PIN"}</Button>
              {settings.pinHash && (
                <Button variant="outline" onClick={clearPin} className="rounded-xl">Remove PIN</Button>
              )}
            </div>
          </div>
        )}
      </Card>

      <Card className="mt-4 p-5 rounded-2xl shadow-card space-y-3">
        <p className="font-semibold">Data</p>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" onClick={exportCSV} className="rounded-xl"><Download className="h-4 w-4 mr-1" /> Export CSV</Button>
          <Button variant="outline" onClick={exportJSON} className="rounded-xl"><Download className="h-4 w-4 mr-1" /> Backup JSON</Button>
        </div>
        <Button variant="outline" onClick={() => { startNewMonth(); toast.success("Started new month"); }} className="w-full rounded-xl">
          <RefreshCw className="h-4 w-4 mr-1" /> Start new month
        </Button>
        <Button variant="ghost" onClick={() => { if (confirm("Delete all data?")) { resetAll(); toast.success("All data reset"); } }} className="w-full text-expense hover:text-expense">
          Reset all data
        </Button>
      </Card>

      <Button
        variant="outline"
        onClick={async () => { await supabase.auth.signOut(); navigate({ to: "/auth", replace: true }); }}
        className="mt-4 w-full h-12 rounded-xl text-expense"
      >
        <LogOut className="h-4 w-4 mr-2" /> Log out
      </Button>

      <p className="text-center text-xs text-muted-foreground mt-6 mb-2">BudgetWise India · securely synced to your account</p>
    </AppShell>
  );
}