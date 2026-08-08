import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User as UserIcon, Wallet, Eye, EyeOff } from "lucide-react";
import { z } from "zod";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — BudgetWise India" },
      { name: "description", content: "Create your free BudgetWise India account to track income, expenses and savings securely in the cloud." },
      { property: "og:title", content: "Sign in — BudgetWise India" },
      { property: "og:description", content: "Create your free BudgetWise India account to track income, expenses and savings securely in the cloud." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

function friendlyAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("already registered") || m.includes("already exists") || m.includes("user already"))
    return "An account with this email already exists. Try signing in instead.";
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed")) return "Please confirm your email before signing in.";
  if (m.includes("password")) return "Password must meet the required security requirements.";
  if (m.includes("email")) return "Please enter a valid email address.";
  return "Unable to create your account. Please try again.";
}

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<null | "verify" | "reset">(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });
  }, [navigate]);

  const google = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) {
      setBusy(false);
      toast.error("Google sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/" });
  };

  const submit = async () => {
    if (mode === "forgot") {
      const parsed = z.string().trim().email().safeParse(email);
      if (!parsed.success) return toast.error("Enter a valid email");
      setBusy(true);
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (error) return toast.error(error.message);
      setSent("reset");
      return;
    }

    if (mode === "signup") {
      const parsed = signUpSchema.safeParse({ fullName, email, password });
      if (!parsed.success) return toast.error(parsed.error.issues[0].message);
      if (password !== confirm) return toast.error("Passwords do not match");
      setBusy(true);
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { full_name: parsed.data.fullName },
        },
      });
      setBusy(false);
      if (error) return toast.error(friendlyAuthError(error.message));
      if (!data.session) { setSent("verify"); return; }
      toast.success("Account created successfully! 🎉");
      navigate({ to: "/" });
      return;
    }

    if (!email.trim() || !password) return toast.error("Enter your email and password");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) return toast.error(friendlyAuthError(error.message));
    toast.success("Welcome back!");
    navigate({ to: "/" });
  };

  if (sent) {
    return (
      <Screen>
        <Card className="w-full max-w-sm p-7 rounded-3xl shadow-soft text-center animate-in fade-in zoom-in-95 duration-300">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-primary flex items-center justify-center">
            <Mail className="h-7 w-7 text-primary-foreground" />
          </div>
          <h2 className="mt-4 text-xl font-bold">Check your inbox</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {sent === "verify"
              ? `We sent a verification link to ${email}. Confirm your email to activate your account.`
              : `We sent a password reset link to ${email}.`}
          </p>
          <Button variant="outline" className="mt-6 w-full rounded-xl" onClick={() => { setSent(null); setMode("signin"); }}>
            Back to sign in
          </Button>
        </Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center mb-6">
          <div className="mx-auto h-16 w-16 rounded-3xl bg-gradient-primary flex items-center justify-center shadow-soft">
            <Wallet className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">BudgetWise India</h1>
          <p className="text-sm text-muted-foreground">Smart money management in ₹</p>
        </div>

        <Card className="p-6 rounded-3xl shadow-soft">
          {mode !== "forgot" ? (
            <>
              <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
                <TabsList className="grid grid-cols-2 w-full rounded-xl">
                  <TabsTrigger value="signin" className="rounded-lg">Sign In</TabsTrigger>
                  <TabsTrigger value="signup" className="rounded-lg">Sign Up</TabsTrigger>
                </TabsList>
              </Tabs>

              <div className="space-y-3 mt-5">
                {mode === "signup" && (
                  <Field icon={<UserIcon className="h-4 w-4" />} label="Full name">
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Rahul Sharma" className="pl-9 h-12 rounded-xl" />
                  </Field>
                )}
                <Field icon={<Mail className="h-4 w-4" />} label="Email address">
                  <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9 h-12 rounded-xl" />
                </Field>
                <Field icon={<Lock className="h-4 w-4" />} label="Password">
                  <Input type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} placeholder="••••••••" className="pl-9 pr-11 h-12 rounded-xl" />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </Field>
                {mode === "signup" && (
                  <Field icon={<Lock className="h-4 w-4" />} label="Confirm password">
                    <Input type={showConfirm ? "text" : "password"} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} placeholder="••••••••" className="pl-9 pr-11 h-12 rounded-xl" />
                    <button type="button" onClick={() => setShowConfirm((v) => !v)} aria-label={showConfirm ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </Field>
                )}

                {mode === "signin" && (
                  <button type="button" onClick={() => setMode("forgot")} className="text-xs text-primary font-medium">
                    Forgot password?
                  </button>
                )}

                <Button type="button" onClick={submit} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
                  {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {mode === "signup" ? "Sign Up" : "Sign in"}
                </Button>

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border" /></div>
                  <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                    <span className="bg-card px-2 text-muted-foreground">or</span>
                  </div>
                </div>

                <Button variant="outline" onClick={google} disabled={busy} className="w-full h-12 rounded-xl">
                  <GoogleIcon /> Continue with Google
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <h2 className="font-semibold text-lg">Reset your password</h2>
              <p className="text-sm text-muted-foreground">We'll email you a secure link to set a new password.</p>
              <Field icon={<Mail className="h-4 w-4" />} label="Email address">
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9 h-12 rounded-xl" />
              </Field>
              <Button onClick={submit} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Send reset link
              </Button>
              <Button variant="ghost" onClick={() => setMode("signin")} className="w-full rounded-xl">Back to sign in</Button>
            </div>
          )}
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-5">
          Your data is encrypted and private to your account.
        </p>
      </div>
    </Screen>
  );
}

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-5 py-10">
      <div className="pointer-events-none fixed -top-24 -left-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-16 h-64 w-64 rounded-full bg-secondary/20 blur-3xl" />
      {children}
    </div>
  );
}

function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="relative mt-1">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>
        {children}
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.5 2.6 30.1 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.6 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.2-.4-4.7H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.3z" />
      <path fill="#FBBC05" d="M10.4 28.7a14.5 14.5 0 0 1 0-9.4l-7.8-6.1a24 24 0 0 0 0 21.6l7.8-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-3.7-13.6-9.1l-7.8 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}