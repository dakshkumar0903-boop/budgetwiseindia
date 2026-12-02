import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/lib/store";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { usePwaInstall } from "@/components/PwaInstallProvider";
import { toast } from "sonner";
import { Download, Moon, Sun, RefreshCw, ShieldCheck, ChevronRight, LogOut, Smartphone, Check } from "lucide-react";
import { useState } from "react";
import { hashPin, randomSalt } from "@/lib/pin";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings — BudgetWise India" },
    { name: "description", content: "Manage BudgetWise India budgets, appearance, app lock and data exports." },
    { property: "og:title", content: "Settings — BudgetWise India" },
    { property: "og:description", content: "Manage BudgetWise India budgets, appearance, app lock and data exports." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { settings, setSettings, txns, wallets, goals, resetAll, startNewMonth } = useStore();
  const profile = useStore((s) => s.profile);
  const navigate = useNavigate();
  const { canInstall, isInstalled, install } = usePwaInstall();
  const [pinDraft, setPinDraft] = useState("");
  const [installHelpOpen, setInstallHelpOpen] = useState(false);
  const [installInstructions, setInstallInstructions] = useState("");

  const installApp = async () => {
    if (isInstalled) return;
    if (!canInstall) {
      const browser = window.navigator.userAgent;
      setInstallInstructions(
        /Android/i.test(browser)
          ? "Open BudgetWise India in Chrome, tap the ⋮ menu, then choose Install app or Add to Home screen."
          : /iPhone|iPad|iPod/i.test(browser)
            ? "Open BudgetWise India in Safari, tap Share, then choose Add to Home Screen."
            : "Open your browser menu and choose Install app or Add to Home screen.",
      );
      setInstallHelpOpen(true);
      return;
    }

    try {
      const accepted = await install();
      if (accepted) toast.success("BudgetWise India added to your home screen.");
    } catch {
      toast.error("Could not open the install prompt. Use your browser menu to install.");
    }
  };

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

      <Card className="mt-4 p-4 rounded-2xl shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-accent text-accent-foreground flex items-center justify-center">
              <Smartphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-medium">Install BudgetWise India</p>
              <p className="text-xs text-muted-foreground">Add it to your home screen for a full-screen app experience.</p>
            </div>
          </div>
          <Button type="button" variant="outline" onClick={installApp} disabled={isInstalled} className="w-full shrink-0 rounded-xl sm:w-auto">
            {isInstalled ? <Check className="mr-2 h-4 w-4" /> : <Download className="mr-2 h-4 w-4" />}
            {isInstalled ? "Installed" : "Install App"}
          </Button>
        </div>
      </Card>

      <Dialog open={installHelpOpen} onOpenChange={setInstallHelpOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader><DialogTitle>Install BudgetWise India</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{installInstructions}</p>
          <Button type="button" variant="outline" onClick={() => setInstallHelpOpen(false)} className="w-full rounded-xl">Got it</Button>
        </DialogContent>
      </Dialog>

      <Card className="mt-4 p-5 rounded-2xl shadow-card space-y-4">
        <p className="font-semibold">Budgets</p>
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