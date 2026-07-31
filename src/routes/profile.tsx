import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Camera, LogOut, Loader2 } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — BudgetWise India" },
      { name: "description", content: "Manage your BudgetWise India account: name, photo, currency and sign-out." },
      { property: "og:title", content: "Your profile — BudgetWise India" },
      { property: "og:description", content: "Manage your BudgetWise India account: name, photo, currency and sign-out." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const profile = useStore((s) => s.profile);
  const setProfile = useStore((s) => s.setProfile);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const userId = useStore((s) => s.userId);
  const [name, setName] = useState(profile?.fullName ?? "");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const avatarPath = profile?.avatarUrl ?? null;

  const loadAvatar = async (path: string) => {
    const { data } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
    if (data?.signedUrl) setSignedUrl(data.signedUrl);
  };
  if (avatarPath && !signedUrl) void loadAvatar(avatarPath);

  const upload = async (file: File) => {
    if (!userId) return;
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image must be under 5 MB");
    setUploading(true);
    const path = `${userId}/avatar-${Date.now()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { setUploading(false); return toast.error("Upload failed"); }
    await setProfile({ avatarUrl: path });
    setSignedUrl(null);
    await loadAvatar(path);
    setUploading(false);
    toast.success("Photo updated");
  };

  const save = async () => {
    if (name.trim().length < 2) return toast.error("Enter your full name");
    setBusy(true);
    await setProfile({ fullName: name.trim() });
    setBusy(false);
    toast.success("Profile saved");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <AppShell>
      <h1 className="text-2xl font-bold mt-2">Profile</h1>
      <p className="text-sm text-muted-foreground">Your account details</p>

      <Card className="mt-4 p-5 rounded-2xl shadow-card flex items-center gap-4">
        <div className="relative">
          <Avatar className="h-20 w-20">
            {signedUrl && <AvatarImage src={signedUrl} alt={profile?.fullName ?? "Profile photo"} />}
            <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xl">
              {(profile?.fullName || profile?.email || "U").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <button
            onClick={() => fileRef.current?.click()}
            className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-soft"
            aria-label="Change profile photo"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        </div>
        <div className="min-w-0">
          <p className="font-semibold truncate">{profile?.fullName || "—"}</p>
          <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
          <p className="text-xs text-muted-foreground mt-1">
            Joined {profile ? new Date(profile.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
          </p>
        </div>
      </Card>

      <Card className="mt-4 p-5 rounded-2xl shadow-card space-y-4">
        <div>
          <Label>Full name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className="mt-1 rounded-xl" />
        </div>
        <div>
          <Label>Email address</Label>
          <Input value={profile?.email ?? ""} disabled className="mt-1 rounded-xl" />
        </div>
        <div>
          <Label>Currency</Label>
          <Select value={profile?.currency ?? "INR"} onValueChange={(v) => setProfile({ currency: v })}>
            <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="INR">₹ Indian Rupee (INR)</SelectItem>
              <SelectItem value="USD">$ US Dollar (USD)</SelectItem>
              <SelectItem value="EUR">€ Euro (EUR)</SelectItem>
              <SelectItem value="GBP">£ British Pound (GBP)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Theme</Label>
          <Select value={settings.theme} onValueChange={(v) => setSettings({ theme: v as "light" | "dark" })}>
            <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={save} disabled={busy} className="w-full h-12 rounded-xl bg-gradient-primary text-primary-foreground">
          {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Save changes
        </Button>
      </Card>

      <Button variant="outline" onClick={signOut} className="mt-4 w-full h-12 rounded-xl text-expense">
        <LogOut className="h-4 w-4 mr-2" /> Log out
      </Button>
    </AppShell>
  );
}