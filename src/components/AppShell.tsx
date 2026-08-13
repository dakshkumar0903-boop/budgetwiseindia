import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Home, ArrowLeftRight, Wallet, Target, BarChart3, HandCoins, Settings as SettingsIcon } from "lucide-react";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/transactions", label: "Txns", icon: ArrowLeftRight },
  { to: "/wallets", label: "Wallets", icon: Wallet },
  { to: "/savings", label: "Goals", icon: Target },
  { to: "/loans", label: "Loans", icon: HandCoins },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/settings", label: "More", icon: SettingsIcon },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const theme = useStore((s) => s.settings.theme);
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      <main className="mx-auto max-w-2xl px-4 pt-4">{children}</main>
      <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-border/60 bg-card/80 backdrop-blur-lg">
        <div className="mx-auto max-w-2xl grid grid-cols-7">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = to === "/" ? pathname === "/" : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-10 items-center justify-center rounded-full transition-all",
                    active && "bg-accent"
                  )}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}