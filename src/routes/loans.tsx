import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore, type Loan } from "@/lib/store";
import { fmtINR, fmtDate, todayISO } from "@/lib/format";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Plus, HandCoins, Trash2, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/loans")({
  head: () => ({
    meta: [
      { title: "Loans & Repayments — BudgetWise India" },
      { name: "description", content: "Track money you borrowed, record repayments and see remaining debt." },
      { property: "og:title", content: "Loans & Repayments — BudgetWise India" },
      { property: "og:description", content: "Track money you borrowed, record repayments and see remaining debt." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoansPage,
});

const REASONS = ["Education", "Medical", "Business", "Personal", "Emergency", "Other"];

function LoansPage() {
  const { loans, repayments } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);

  const repaidByLoan = useMemo(() => {
    const m = new Map<string, number>();
    repayments.forEach((r) => m.set(r.loanId, (m.get(r.loanId) ?? 0) + r.amount));
    return m;
  }, [repayments]);

  const totalBorrowed = loans.reduce((s, l) => s + l.amount, 0);
  const totalRepaid = loans.reduce((s, l) => s + Math.min(l.amount, repaidByLoan.get(l.id) ?? 0), 0);
  const remainingDebt = Math.max(0, totalBorrowed - totalRepaid);
  const activeLoan = detail ? loans.find((l) => l.id === detail) ?? null : null;

  return (
    <AppShell>
      <div className="flex items-start justify-between mt-2">
        <div>
          <h1 className="text-2xl font-bold">Loans</h1>
          <p className="text-sm text-muted-foreground">Money you borrowed & repayments</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="bg-gradient-primary text-primary-foreground rounded-xl h-10">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </div>

      <div className="bg-gradient-primary rounded-3xl p-6 shadow-soft text-primary-foreground mt-4">
        <p className="text-sm opacity-80">Remaining debt</p>
        <p className="text-3xl font-bold mt-1">{fmtINR(remainingDebt)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/15 backdrop-blur px-3 py-2.5">
            <p className="text-xs opacity-80">Total borrowed</p>
            <p className="font-semibold mt-0.5">{fmtINR(totalBorrowed)}</p>
          </div>
          <div className="rounded-2xl bg-white/15 backdrop-blur px-3 py-2.5">
            <p className="text-xs opacity-80">Total repaid</p>
            <p className="font-semibold mt-0.5">{fmtINR(totalRepaid)}</p>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        {loans.length === 0 ? (
          <Card className="p-8 text-center rounded-2xl shadow-card">
            <HandCoins className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm text-muted-foreground mt-2">No loans yet. Tap Add to record one.</p>
          </Card>
        ) : (
          loans.map((l) => {
            const repaid = Math.min(l.amount, repaidByLoan.get(l.id) ?? 0);
            const remaining = Math.max(0, l.amount - repaid);
            const paid = remaining === 0;
            return (
              <Card
                key={l.id}
                role="button"
                tabIndex={0}
                onClick={() => setDetail(l.id)}
                onKeyDown={(e) => e.key === "Enter" && setDetail(l.id)}
                className="p-4 rounded-2xl shadow-card cursor-pointer active:scale-[0.99] transition"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{l.lender}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(l.dateTaken)}{l.interest ? ` · ${l.interest}` : ""}{l.duration ? ` · ${l.duration}` : ""}</p>
                  </div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${paid ? "bg-income/15 text-income" : "bg-expense/15 text-expense"}`}>
                    {paid ? "Paid ✓" : "Active"}
                  </span>
                </div>
                <Progress value={l.amount ? (repaid / l.amount) * 100 : 0} className="mt-3 h-2" />
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span>Loan {fmtINR(l.amount)} · Repaid {fmtINR(repaid)}</span>
                  <span className="font-medium text-foreground">Left {fmtINR(remaining)}</span>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <AddLoanDialog open={addOpen} onOpenChange={setAddOpen} />
      <LoanDetailDialog loan={activeLoan} onClose={() => setDetail(null)} />
    </AppShell>
  );
}

function AddLoanDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const addLoan = useStore((s) => s.addLoan);
  const [amount, setAmount] = useState("");
  const [lender, setLender] = useState("");
  const [dateTaken, setDateTaken] = useState(todayISO());
  const [duration, setDuration] = useState("");
  const [interest, setInterest] = useState("");
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid loan amount");
    if (!lender.trim()) return toast.error("Enter who you borrowed from");
    if (!dateTaken) return toast.error("Pick the date taken");
    setBusy(true);
    try {
      const finalReason = reason === "Other" ? customReason.trim() || "Other" : reason;
      await addLoan({
        lender: lender.trim(), amount: amt, dateTaken,
        duration: duration.trim() || undefined,
        interest: interest.trim() || undefined,
        reason: finalReason || undefined,
      });
      toast.success("Loan saved");
      setAmount(""); setLender(""); setDuration(""); setInterest(""); setReason(""); setCustomReason("");
      onOpenChange(false);
    } catch {
      toast.error("Could not save the loan");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>Add Loan</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>Loan amount (₹) *</Label>
            <Input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="50000" className="h-14 text-2xl font-bold" />
          </div>
          <div>
            <Label>Borrowed from *</Label>
            <Input value={lender} onChange={(e) => setLender(e.target.value)} placeholder="e.g. Rahul" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Date taken *</Label>
              <Input type="date" value={dateTaken} onChange={(e) => setDateTaken(e.target.value)} />
            </div>
            <div>
              <Label>Duration (optional)</Label>
              <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="6 months" />
            </div>
          </div>
          <div>
            <Label>Interest (optional)</Label>
            <Input value={interest} onChange={(e) => setInterest(e.target.value)} placeholder="5% / ₹2,000 / No interest" />
          </div>
          <div>
            <Label>Reason (optional)</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger className="rounded-xl"><SelectValue placeholder="Pick a reason" /></SelectTrigger>
              <SelectContent className="rounded-xl bg-popover">
                {REASONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            {reason === "Other" && (
              <Input className="mt-2" value={customReason} onChange={(e) => setCustomReason(e.target.value)} placeholder="Custom reason" />
            )}
          </div>
          <Button onClick={save} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">Save Loan</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LoanDetailDialog({ loan, onClose }: { loan: Loan | null; onClose: () => void }) {
  const { repayments, addRepayment, deleteRepayment, deleteLoan } = useStore();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(todayISO());
  const [notes, setNotes] = useState("");
  const [showForm, setShowForm] = useState(false);

  const history = repayments
    .filter((r) => r.loanId === loan?.id)
    .sort((a, b) => a.date.localeCompare(b.date));
  const repaid = history.reduce((s, r) => s + r.amount, 0);
  const remaining = Math.max(0, (loan?.amount ?? 0) - repaid);
  const paid = !!loan && remaining === 0;

  const save = async () => {
    if (!loan) return;
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) return toast.error("Enter a valid repayment amount");
    if (amt > remaining) return toast.error(`You cannot repay more than the remaining ${fmtINR(remaining)}`);
    if (!date) return toast.error("Pick a repayment date");
    await addRepayment({ loanId: loan.id, amount: amt, date, notes: notes.trim() || undefined });
    toast.success("Repayment recorded");
    setAmount(""); setNotes(""); setShowForm(false);
  };

  return (
    <Dialog open={!!loan} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>{loan?.lender}</DialogTitle></DialogHeader>
        {loan && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-muted/50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{fmtINR(loan.amount)}</p>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paid ? "bg-income/15 text-income" : "bg-expense/15 text-expense"}`}>
                  {paid ? "Paid ✓" : "Active"}
                </span>
              </div>
              <Progress value={loan.amount ? (repaid / loan.amount) * 100 : 0} className="mt-3 h-2" />
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span>Repaid {fmtINR(repaid)}</span>
                <span>Remaining {fmtINR(remaining)}</span>
              </div>
            </div>

            <div className="text-sm space-y-2">
              <Row label="Date taken" value={fmtDate(loan.dateTaken)} />
              <Row label="Duration" value={loan.duration || "Not specified"} />
              <Row label="Interest" value={loan.interest || "No interest"} />
              <Row label="Reason" value={loan.reason || "Not specified"} />
            </div>

            <div>
              <p className="font-semibold text-sm mb-2">Repayment history</p>
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">No repayments yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {history.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-2 text-sm rounded-xl border p-2.5">
                      <div className="min-w-0">
                        <p className="font-medium">{fmtDate(r.date)} — {fmtINR(r.amount)}</p>
                        {r.notes && <p className="text-xs text-muted-foreground truncate">{r.notes}</p>}
                      </div>
                      <Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground" onClick={() => deleteRepayment(r.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {paid ? (
              <p className="flex items-center gap-2 text-sm text-income font-medium"><CheckCircle2 className="h-4 w-4" /> This loan is fully repaid.</p>
            ) : showForm ? (
              <div className="space-y-3 rounded-2xl border p-3">
                <div>
                  <Label>Repayment amount (₹)</Label>
                  <Input type="number" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
                </div>
                <div>
                  <Label>Repayment date</Label>
                  <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div>
                  <Label>Notes (optional)</Label>
                  <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
                <div className="flex gap-2">
                  <Button onClick={save} className="flex-1 bg-gradient-primary text-primary-foreground rounded-xl">Save Repayment</Button>
                  <Button variant="outline" className="rounded-xl" onClick={() => setShowForm(false)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <Button onClick={() => setShowForm(true)} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
                <Plus className="h-4 w-4 mr-1" /> Add Repayment
              </Button>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>Close</Button>
              <Button
                variant="outline"
                className="rounded-xl text-expense"
                onClick={async () => { await deleteLoan(loan.id); toast.success("Loan deleted"); onClose(); }}
              >
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}