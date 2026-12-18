import { SignIn, SignUp, useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Logo } from "@/components/joboka/Logo";
import { Button } from "@/components/ui/button";
import { PENDING_ROLE_STORAGE_KEY } from "@/hooks/use-session";
import { useClerkConfigured } from "@/lib/clerk-context";
import { cn } from "@/lib/utils";

const search = z.object({ mode: z.string().optional(), role: z.string().optional() });

export const Route = createFileRoute("/login")({
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Sign in — Joboka" },
      { name: "description", content: "Sign in to Joboka to continue to your account." },
      { property: "og:title", content: "Sign in — Joboka" },
      { property: "og:description", content: "Welcome back to Joboka." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Login,
});

const clerkAppearance = {
  variables: {
    colorPrimary: "#073C35",
    borderRadius: "9px",
  },
  elements: {
    rootBox: "w-full",
    card: "shadow-none border border-border rounded-2xl w-full bg-card",
    socialButtonsBlockButton: "h-11 rounded-[9px]",
    formButtonPrimary: "h-11 rounded-[9px] bg-[#073C35] hover:bg-[#052e29]",
  },
};

function SignedInRedirect() {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: "/home", replace: true });
  }, [navigate]);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 text-center">
      <p className="text-sm text-muted-foreground">You are signed in. Opening your workspace…</p>
      <Button asChild className="mt-4">
        <Link to="/home">Continue to Joboka</Link>
      </Button>
    </div>
  );
}

function ClerkAuthCard({ signup }: { signup: boolean }) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
        Loading secure Clerk sign-in…
      </div>
    );
  }

  if (isSignedIn) {
    return <SignedInRedirect />;
  }

  return signup ? (
    <SignUp
      routing="hash"
      signInUrl="/login"
      fallbackRedirectUrl="/home"
      appearance={clerkAppearance}
    />
  ) : (
    <SignIn
      routing="hash"
      signUpUrl="/login?mode=signup"
      fallbackRedirectUrl="/home"
      appearance={clerkAppearance}
    />
  );
}

const ROLE_OPTIONS = [
  { id: "seeker", label: "Job Seeker" },
  { id: "employer", label: "Employer" },
  { id: "both", label: "Both" },
] as const;

function Login() {
  const clerkReady = useClerkConfigured();
  const { mode, role } = Route.useSearch();
  const navigate = Route.useNavigate();
  const signup = mode === "signup";
  const [pickedRole, setPickedRole] = useState<"seeker" | "employer" | "both">(
    role === "employer" || role === "both" ? role : "seeker",
  );

  useEffect(() => {
    if (role === "seeker" || role === "employer" || role === "both") {
      setPickedRole(role);
    }
  }, [role]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.sessionStorage.setItem(PENDING_ROLE_STORAGE_KEY, pickedRole);
    } catch {
      // Ignore storage errors
    }
  }, [pickedRole]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="mb-5 flex w-full max-w-[420px] items-center justify-between">
        <Link to="/" aria-label="Joboka home">
          <Logo />
        </Link>
        <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
          Back to home
        </Link>
      </div>

      <div className="w-full max-w-[420px] space-y-4">
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 rounded-xl border border-border bg-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!signup}
            onClick={() => void navigate({ to: "/login", search: {} })}
            className={cn(
              "h-10 rounded-lg text-sm font-semibold transition-colors",
              !signup ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={signup}
            onClick={() =>
              void navigate({ to: "/login", search: { mode: "signup", role: pickedRole } })
            }
            className={cn(
              "h-10 rounded-lg text-sm font-semibold transition-colors",
              signup ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            Create Account
          </button>
        </div>

        {signup && (
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="text-xs font-semibold text-muted-foreground">I am joining JOBOKA as</p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {ROLE_OPTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setPickedRole(r.id)}
                  className={cn(
                    "h-9 rounded-lg border text-xs font-semibold transition-colors",
                    pickedRole === r.id
                      ? "border-primary bg-secondary text-primary"
                      : "border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {!clerkReady ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm">
            <h1 className="text-lg font-bold">Authentication setup incomplete</h1>
            <p className="mt-2 text-muted-foreground">
              Clerk sign-in requires a valid publishable key (<code>pk_live_...</code> or{" "}
              <code>pk_test_...</code>) in <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> or{" "}
              <code>VITE_CLERK_PUBLISHABLE_KEY</code>.
            </p>
            <Button asChild variant="outline" className="mt-4">
              <Link to="/jobs">Browse public jobs</Link>
            </Button>
          </div>
        ) : (
          <ClerkAuthCard signup={signup} />
        )}
      </div>
    </div>
  );
}
