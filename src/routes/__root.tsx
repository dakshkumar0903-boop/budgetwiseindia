import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { PinLock } from "@/components/PinLock";
import { useStore } from "@/lib/store";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Onboarding } from "@/components/Onboarding";
import { Loader2 } from "lucide-react";
import { useNavigate, useRouterState } from "@tanstack/react-router";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "BudgetWise India — Smart Finance for Indian Families" },
      { name: "description", content: "Track income, expenses, wallets, budgets and savings in Indian Rupees. Offline-first, private, and beautifully simple." },
      { name: "author", content: "BudgetWise India" },
      { name: "theme-color", content: "#7c3aed" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "BudgetWise India" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { property: "og:title", content: "BudgetWise India — Smart Finance for Indian Families" },
      { property: "og:description", content: "Track income, expenses, wallets, budgets and savings in Indian Rupees. Offline-first, private, and beautifully simple." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "BudgetWise India — Smart Finance for Indian Families" },
      { name: "twitter:description", content: "Track income, expenses, wallets, budgets and savings in Indian Rupees. Offline-first, private, and beautifully simple." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ef1402d4-39c9-4bc9-9244-377e1a1344ad/id-preview-b47957e8--6a978bbc-8f47-4903-87c6-efaad6633e2c.lovable.app-1785123653694.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ef1402d4-39c9-4bc9-9244-377e1a1344ad/id-preview-b47957e8--6a978bbc-8f47-4903-87c6-efaad6633e2c.lovable.app-1785123653694.png" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "apple-touch-icon", href: "/icon-512.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate />
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}

const PUBLIC_ROUTES = ["/auth", "/reset-password"];

function AuthGate() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const isPublic = PUBLIC_ROUTES.includes(pathname);

  const loadAll = useStore((s) => s.loadAll);
  const subscribeRealtime = useStore((s) => s.subscribeRealtime);
  const clear = useStore((s) => s.clear);
  const hydrated = useStore((s) => s.hydrated);
  const profile = useStore((s) => s.profile);
  const pinEnabled = useStore((s) => s.settings.pinEnabled);
  const pinHash = useStore((s) => s.settings.pinHash);

  const [checked, setChecked] = useState(false);
  const [session, setSession] = useState<boolean>(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    let unsubRealtime: (() => void) | undefined;

    const apply = async (userId: string | null) => {
      unsubRealtime?.();
      unsubRealtime = undefined;
      if (userId) {
        setSession(true);
        await loadAll(userId);
        unsubRealtime = subscribeRealtime(userId);
      } else {
        setSession(false);
        clear();
      }
      setChecked(true);
    };

    supabase.auth.getSession().then(({ data }) => apply(data.session?.user.id ?? null));

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        apply(s?.user.id ?? null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
      unsubRealtime?.();
    };
  }, [loadAll, subscribeRealtime, clear]);

  useEffect(() => {
    if (checked && !session && !isPublic) navigate({ to: "/auth" });
  }, [checked, session, isPublic, navigate]);

  if (isPublic) return <Outlet />;

  if (!checked || (session && !hydrated)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  if (pinEnabled && pinHash.length > 0 && !unlocked) {
    return <PinLock onUnlock={() => setUnlocked(true)} />;
  }

  return (
    <>
      <Outlet />
      {profile && !profile.onboarded && <Onboarding />}
    </>
  );
}
