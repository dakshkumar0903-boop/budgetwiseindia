import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useStore } from "@/lib/store";
import { toast } from "sonner";
import { ArrowRight, Check, Loader2, Minus, PartyPopper, Plus, X } from "lucide-react";

const STEPS = 2;

export function Onboarding() {
  const setSettings = useStore((s) => s.setSettings);
  const setProfile = useStore((s) => s.setProfile);
  const userId = useStore((s) => s.userId);
  const welcomeKey = userId ? `bw-welcome-seen-${userId}` : null;
  const [showWelcome, setShowWelcome] = useState(() => {
    if (typeof window === "undefined" || !welcomeKey) return false;
    return window.localStorage.getItem(welcomeKey) !== "1";
  });
  const [closing, setClosing] = useState(false);
  const [step, setStep] = useState(1);
  const [daily, setDaily] = useState("");
  const [monthly, setMonthly] = useState("");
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
    if (step === 1) {
      if (!daily || parseFloat(daily) <= 0) return toast.error("Enter a daily budget above ₹0");
      return setStep(2);
    }
    if (!monthly || parseFloat(monthly) <= 0) return toast.error("Enter a monthly budget above ₹0");

    setBusy(true);
    try {
      await setSettings({ dailyBudget: parseFloat(daily), monthlyBudget: parseFloat(monthly) });
      await setProfile({ currency: "INR", onboarded: true });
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
            <p className="mt-2 text-sm text-muted-foreground">Your account is ready. Let's set up your budget.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open>
      <DialogContent className="rounded-3xl max-w-sm max-h-[90dvh] overflow-y-auto [&>button]:hidden" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <div className="flex gap-1.5 mb-1">
          {Array.from({ length: STEPS }).map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < step ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>

        <div key={step} className="animate-in fade-in slide-in-from-right-3 duration-300">
          {step === 1 ? (
            <Step title="Set Your Daily Budget" hint="How much do you plan to spend per day?">
              <AmountInput label="Daily budget (₹)" value={daily} onChange={setDaily} placeholder="e.g. 500" onSubmit={next} />
              <NextButton onClick={next} busy={busy} last={false} />
            </Step>
          ) : (
            <Step title="Set Your Monthly Budget" hint="How much do you plan to spend per month?">
              <AmountInput label="Monthly budget (₹)" value={monthly} onChange={setMonthly} placeholder="e.g. 20000" onSubmit={next} />
              <NextButton onClick={next} busy={busy} last />
            </Step>
          )}
        </div>

        {step > 1 && (
          <button onClick={() => setStep(1)} className="text-xs text-muted-foreground mx-auto">Back</button>
        )}
      </DialogContent>
    </Dialog>
  );
}

function NextButton({ onClick, busy, last }: { onClick: () => void; busy: boolean; last: boolean }) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="w-full h-14 mt-5 rounded-xl bg-gradient-primary text-primary-foreground text-base font-semibold shadow-soft active:scale-[0.98] transition"
    >
      {busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
      {last ? "Finish" : "Next"}
      {last ? <Check className="h-5 w-5 ml-2" /> : <ArrowRight className="h-5 w-5 ml-2" />}
    </Button>
  );
}

function AmountInput({ label, value, onChange, placeholder, onSubmit }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; onSubmit?: () => void }) {
  const bump = (delta: number) => {
    const n = parseFloat(value);
    const base = Number.isFinite(n) ? n : 0;
    onChange(String(Math.max(0, base + delta)));
  };
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2 mt-1">
        <button type="button" aria-label="Decrease by 10" onClick={() => bump(-10)} className="h-12 w-12 shrink-0 rounded-xl border flex items-center justify-center hover:bg-muted active:scale-95 transition">
          <Minus className="h-4 w-4" />
        </button>
        <Input
          type="number"
          inputMode="numeric"
          step={10}
          min={0}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              onSubmit?.();
            }
          }}
          autoFocus
          className="h-14 text-2xl font-bold rounded-xl text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-inner-spin-button]:m-0"
        />
        <button type="button" aria-label="Increase by 10" onClick={() => bump(10)} className="h-12 w-12 shrink-0 rounded-xl border flex items-center justify-center hover:bg-muted active:scale-95 transition">
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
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
