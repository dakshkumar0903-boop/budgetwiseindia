import { useState } from "react";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { hashPin, safeEqual } from "@/lib/pin";

export function PinLock({ onUnlock }: { onUnlock: () => void }) {
  const pinHash = useStore((s) => s.settings.pinHash);
  const pinSalt = useStore((s) => s.settings.pinSalt);
  const [entry, setEntry] = useState("");
  const [err, setErr] = useState(false);

  const press = async (d: string) => {
    setErr(false);
    if (d === "back") return setEntry((e) => e.slice(0, -1));
    if (entry.length >= 4) return;
    const next = entry + d;
    setEntry(next);
    if (next.length === 4) {
      const candidate = await hashPin(next, pinSalt);
      if (safeEqual(candidate, pinHash)) onUnlock();
      else { setErr(true); setTimeout(() => setEntry(""), 400); }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6">
      <div className="h-16 w-16 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-soft">
        <Lock className="h-8 w-8 text-primary-foreground" />
      </div>
      <h1 className="text-xl font-bold mt-4">Enter PIN</h1>
      <p className="text-sm text-muted-foreground">Unlock BudgetWise India</p>
      <div className="flex gap-3 mt-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-4 w-4 rounded-full border-2 transition-all ${entry.length > i ? "bg-primary border-primary" : err ? "border-expense" : "border-muted-foreground/40"}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 mt-8 w-64">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map((k, i) => (
          <Button key={i} variant="ghost" disabled={k === ""} onClick={() => k && press(k)} className="h-14 text-xl rounded-2xl bg-card shadow-card disabled:opacity-0">
            {k === "back" ? "⌫" : k}
          </Button>
        ))}
      </div>
    </div>
  );
}