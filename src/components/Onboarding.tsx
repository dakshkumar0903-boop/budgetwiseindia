import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { ArrowRight, Check, Loader2, PartyPopper, X } from "lucide-react";

const STEPS = 4;

export function Onboarding() {
  const setSettings = useStore((s) => s.setSettings);
  const setProfile = useStore((s) => s.setProfile);
  const addWallet = useStore((s) => s.addWallet);
  const userId = useStore((s) => s.userId);
  const welcomeKey = userId ? `bw-welcome-seen-${userId}` : null;
  const [showWelcome, setShowWelcome] = useState(() => {
    if (typeof window === "undefined" || !welcomeKey) return false;
    return window.localStorage.getItem(welcomeKey) !== "1";
  });
  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState(1);
  const [daily, setDaily] = useState("500");
  const [monthly, setMonthly] = useState("20000");
  const [currency, setCurrency] = useState("INR");
  const [walletName, setWalletName] = useState("");
  const [walletType, setWalletType] = useState("cash");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const dismissWelcome = () => {
    if (closing) return;
    setClosing(true);
    if (welcomeKey) window.localStorage.setItem(welcomeKey, "1");
    window.setTimeout(() => setShowWelcome(false), 300);
  };

  useEffect(() => {
    if (!showWelcome) return;
    const t = window.setTimeout(dismissWelcome, 2500);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showWelcome]);

  const next = async () => {
    if (step === 1 && (!daily || parseFloat(daily) <= 0)) return toast.error("Enter a daily budget above ₹0");
    if (step === 2 && (!monthly || parseFloat(monthly) <= 0)) return toast.error("Enter a monthly budget above ₹0");
    if (step < STEPS) return setStep(step + 1);

    setBusy(true);
    try {
      await setSettings({ dailyBudget: parseFloat(daily), monthlyBudget: parseFloat(monthly) });
      if (walletName.trim()) await addWallet({ name: walletName.trim(), type: walletType as any, balance: 0 });
      await setProfile({ currency, onboarded: true });
      setDone(true);
      toast.success("You're all set! 🎉");
    } catch {
      toast.error("Could not save your setup. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done) return null;

  if (showWelcome) {
    return (
      <Dialog open>
        <DialogContent
          className={`rounded-3xl max-w-sm [&>button]:hidden ${closing ? "animate-out fade-out zoom-out-95 duration-300" : "animate-in fade-in zoom-in-95 duration-300"}`}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={dismissWelcome}
        >
          <button
            type="button"
            aria-label="Close welcome message"
            onClick={dismissWelcome}
            className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-muted transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="text-center py-4">
            <div className="mx-auto h-16 w-16 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-soft">
              <PartyPopper className="h-8 w-8 text-primary-foreground" />
            </div>
            <h2 className="mt-4 text-xl font-bold">Welcome to BudgetWise India 🎉</h2>
            <p className="mt-2 text-sm text-muted-foreground">Let's personalize your budgeting experience.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open>
      <DialogContent className="rounded-3xl max-w-sm [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <div className="flex gap-1.5 mb-1">
          {Array.from({ length: STEPS }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        <div key={step} className="animate-in fade-in slide-in-from-right-3 duration-300">
          {step === 1 && (
            <Step title="Set your daily budget" hint="How much do you plan to spend per day?">
              <Label className="text-xs text-muted-foreground">Daily budget (₹)</Label>
              <Input type="number" inputMode="decimal" value={daily} onChange={(e) => setDaily(e.target.value)} className="h-14 text-2xl font-bold rounded-xl mt-1" />
            </Step>
          )}

          {step === 2 && (
            <Step title="Set your monthly budget" hint="Your total spending limit for the month.">
              <Label className="text-xs text-muted-foreground">Monthly budget (₹)</Label>
              <Input type="number" inputMode="decimal" value={monthly} onChange={(e) => setMonthly(e.target.value)} className="h-14 text-2xl font-bold rounded-xl mt-1" />
            </Step>
          )}

          {step === 3 && (
            <Step title="Preferred currency" hint="Indian Rupee is the default.">
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="INR">₹ Indian Rupee (INR)</SelectItem>
                  <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
                  <SelectItem value="EUR">€ Euro (EUR)</SelectItem>
                  <SelectItem value="GBP">£ British Pound (GBP)</SelectItem>
                </SelectContent>
              </Select>
            </Step>
          )}

          {step === 4 && (
            <Step title="Create your first wallet" hint="Optional — you already have Cash, UPI, Bank/Card and Others.">
              <Label className="text-xs text-muted-foreground">Wallet name</Label>
              <Input value={walletName} onChange={(e) => setWalletName(e.target.value)} placeholder="e.g. SBI Savings" className="h-12 rounded-xl mt-1" />
              <Label className="text-xs text-muted-foreground mt-3 block">Wallet type</Label>
              <Select value={walletType} onValueChange={setWalletType}>
                <SelectTrigger className="h-12 rounded-xl mt-1"><SelectValue /></SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="cash">💸 Cash</SelectItem>
                  <SelectItem value="upi">📱 UPI</SelectItem>
                  <SelectItem value="bank">🏦 Bank / Debit / Credit Card</SelectItem>
                  <SelectItem value="other">📦 Others</SelectItem>
                </SelectContent>
              </Select>
            </Step>
          )}
        </div>

        <Button onClick={next} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground mt-2">
          {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
          {step === STEPS ? "Finish setup" : "Continue"}
          {step === STEPS ? <Check className="h-4 w-4 ml-2" /> : <ArrowRight className="h-4 w-4 ml-2" />}
        </Button>
        {step > 1 && step < STEPS && (
          <button onClick={() => setStep(step - 1)} className="text-xs text-muted-foreground">Back</button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Step({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="py-1">
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="text-sm text-muted-foreground mb-4">{hint}</p>
      {children}
    </div>
  );
}