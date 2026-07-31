import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { KeyRound, Loader2 } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — BudgetWise India" },
      { name: "description", content: "Choose a new password for your BudgetWise India account." },
      { property: "og:title", content: "Reset password — BudgetWise India" },
      { property: "og:description", content: "Choose a new password for your BudgetWise India account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (password.length < 8) return toast.error("Password must be at least 8 characters");
    if (password !== confirm) return toast.error("Passwords do not match");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-5">
      <Card className="w-full max-w-sm p-6 rounded-3xl shadow-soft animate-in fade-in zoom-in-95 duration-300">
        <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-primary flex items-center justify-center">
          <KeyRound className="h-7 w-7 text-primary-foreground" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-center">Set a new password</h1>
        <div className="space-y-3 mt-5">
          <div>
            <Label className="text-xs text-muted-foreground">New password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl mt-1" placeholder="••••••••" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">Confirm password</Label>
            <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 rounded-xl mt-1" placeholder="••••••••" />
          </div>
          <Button onClick={submit} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
            {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Update password
          </Button>
        </div>
      </Card>
    </div>
  );
}