import { ClerkLoaded, ClerkLoading, SignIn, SignUp, useAuth } from "@clerk/tanstack-react-start";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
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
      { name: "description", content: "Sign in or create your Joboka Career ID account." },
      { property: "og:title", content: "Sign in — Joboka" },
      { property: "og:description", content: "Welcome to Joboka — Your Career. Your Match." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
    links: [
      {
        rel: "preload",
        as: "script",
        href: "/__clerk/npm/@clerk/clerk-js@6/dist/clerk.browser.js",
        crossOrigin: "anonymous",
      },
      {
        rel: "preload",
        as: "script",
        href: "/__clerk/npm/@clerk/ui@1/dist/ui.browser.js",
        crossOrigin: "anonymous",
      },
    ],
  }),
  component: Login,
});

const clerkAppearance = {
  variables: {
    colorPrimary: "#073C35",
    colorText: "#18221E",
    colorTextSecondary: "#5A6B64",
    colorBackground: "#FFFFFF",
    colorInputBackground: "#F8FBF9",
    colorInputText: "#18221E",
    borderRadius: "10px",
    fontFamily: '"Inter", system-ui, sans-serif',
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full shadow-none border border-border rounded-2xl bg-card p-6",
    headerTitle: "font-display text-xl font-bold tracking-tight text-foreground",
    headerSubtitle: "text-sm text-muted-foreground",
    socialButtonsBlockButton:
      "h-11 rounded-[10px] border border-border bg-background hover:bg-secondary/60 text-sm font-medium shadow-none",
    dividerLine: "bg-border",
    dividerText: "text-xs text-muted-foreground",
    formFieldLabel: "text-xs font-semibold text-foreground",
    formFieldInput:
      "h-11 rounded-[10px] border border-input bg-background text-sm focus:border-primary focus:ring-primary/20",
    formButtonPrimary:
      "h-11 rounded-[10px] bg-[#073C35] hover:bg-[#052e29] text-sm font-semibold shadow-none",
    footerActionLink: "text-primary font-semibold hover:text-primary-dark",
  },
};

function SignedInRedirect({ target = "/home" }: { target?: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    void navigate({ to: target as "/home", replace: true });
  }, [navigate, target]);

  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-xs">
      <div className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-primary">
        <CheckCircle2 className="size-6" />
      </div>
      <h2 className="mt-4 text-lg font-bold">You&apos;re signed in</h2>
      <p className="mt-1 text-sm text-muted-foreground">Opening your Joboka workspace…</p>
      <Button asChild className="mt-5 w-full">
        <Link to={target as "/home"}>Continue to Dashboard</Link>
      </Button>
    </div>
  );
}

function AuthCardSkeleton() {
  return (
    <div className="space-y-4 rounded-2xl border border-border bg-card p-6">
      <div className="space-y-1.5">
        <div className="h-5 w-40 animate-pulse rounded-md bg-muted" />
        <div className="h-4 w-56 animate-pulse rounded-md bg-muted/70" />
      </div>
      <div className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-border bg-background text-sm font-medium text-muted-foreground">
        <span className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
        Loading Google &amp; email options…
      </div>
      <div className="space-y-2.5 pt-1">
        <div className="h-11 w-full animate-pulse rounded-[10px] bg-muted/70" />
        <div className="h-11 w-full animate-pulse rounded-[10px] bg-primary/20" />
      </div>
    </div>
  );
}

function ClerkAuthCard({
  signup,
  targetRole,
}: {
  signup: boolean;
  targetRole: "seeker" | "employer" | "both" | "keep";
}) {
  const { isSignedIn } = useAuth();
  const redirectTarget = targetRole === "keep" ? "/home" : `/home?role=${targetRole}`;

  return (
    <>
      <ClerkLoading>
        <AuthCardSkeleton />
      </ClerkLoading>
      <ClerkLoaded>
        {isSignedIn ? (
          <SignedInRedirect target={redirectTarget} />
        ) : signup ? (
          <SignUp
            routing="hash"
            signInUrl="/login"
            forceRedirectUrl={redirectTarget}
            fallbackRedirectUrl={redirectTarget}
            appearance={clerkAppearance}
          />
        ) : (
          <SignIn
            routing="hash"
            signUpUrl="/login?mode=signup"
            {...(targetRole !== "keep" ? { forceRedirectUrl: redirectTarget } : {})}
            fallbackRedirectUrl={redirectTarget}
            appearance={clerkAppearance}
          />
        )}
      </ClerkLoaded>
    </>
  );
}

const ROLE_OPTIONS = [
  { id: "seeker", label: "Job Seeker", hint: "Find roles & matches", icon: User },
  { id: "employer", label: "Employer", hint: "Hire directly", icon: Building2 },
  { id: "both", label: "Both", hint: "Seek & hire", icon: Users },
] as const;

const WORKFLOW_STEPS = [
  {
    n: "01",
    t: "Sign in or choose your role",
    d: "Continue with Google or email in seconds as a professional, employer, or both.",
  },
  {
    n: "02",
    t: "Build your permanent Career ID",
    d: "Keep verified credentials, skills, and private salary preferences under your control.",
  },
  {
    n: "03",
    t: "Match directly — zero agents",
    d: "Two-way proposals and private interviews unlock only when both sides accept.",
  },
] as const;

function Login() {
  const clerkReady = useClerkConfigured();
  const { mode, role } = Route.useSearch();
  const navigate = Route.useNavigate();
  const signup = mode === "signup";
  const [pickedRole, setPickedRole] = useState<"seeker" | "employer" | "both">(
    role === "employer" || role === "both" ? role : "seeker",
  );
  const [signInRole, setSignInRole] = useState<"keep" | "seeker" | "employer" | "both">(
    role === "seeker" || role === "employer" || role === "both" ? role : "keep",
  );
  const effectiveTargetRole = signup ? pickedRole : signInRole;

  useEffect(() => {
    if (role === "seeker" || role === "employer" || role === "both") {
      setPickedRole(role);
      setSignInRole(role);
    }
  }, [role]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (effectiveTargetRole !== "keep") {
        window.sessionStorage.setItem(PENDING_ROLE_STORAGE_KEY, effectiveTargetRole);
        window.localStorage.setItem(PENDING_ROLE_STORAGE_KEY, effectiveTargetRole);
      } else {
        window.sessionStorage.removeItem(PENDING_ROLE_STORAGE_KEY);
        window.localStorage.removeItem(PENDING_ROLE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [effectiveTargetRole]);

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[minmax(380px,0.92fr)_1.08fr]">
      {/* Brand & Workflow Panel (Desktop) */}
      <aside className="hidden flex-col justify-between bg-[radial-gradient(circle_at_top_left,#0C6F52,#073C35_68%)] p-10 text-primary-foreground lg:flex xl:p-14">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="Joboka home">
            <Logo light />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-primary-foreground/90">
            <ShieldCheck className="size-3.5 text-[#A5EB6E]" aria-hidden />
            Verified Ecosystem
          </span>
        </div>

        <div className="my-auto max-w-md space-y-7 py-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B9E38A]">
              <Sparkles className="size-3.5" aria-hidden />
              Your Career. Your Match.
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold leading-tight text-white xl:text-4xl">
              Direct careers built on mutual trust.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-primary-foreground/80">
              One permanent Career ID for professionals and a transparent Company Passport for
              direct employers — no placement fees, no cold spam.
            </p>
          </div>

          <ol className="space-y-4">
            {WORKFLOW_STEPS.map((step) => (
              <li
                key={step.n}
                className="flex gap-3.5 rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#7CC04B]/20 font-display text-xs font-bold text-[#B9E38A]">
                  {step.n}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{step.t}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-primary-foreground/75">
                    {step.d}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <p className="text-xs text-primary-foreground/65">
          Zero external recruitment agents · Protected privacy controls · Made in Kerala
        </p>
      </aside>

      {/* Clean Authentication Column */}
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[420px] space-y-5">
          <div className="flex items-center justify-between">
            <Link to="/" aria-label="Joboka home" className="lg:hidden">
              <Logo size="sm" />
            </Link>
            <Link
              to="/"
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to home
            </Link>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
              {signup ? "Create your account" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {signup
                ? "Pick your primary role and continue with Google or email."
                : "Sign in to access your Career ID, proposals, and messages."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 rounded-xl border border-border bg-muted/50 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!signup}
              onClick={() => void navigate({ to: "/login", search: {} })}
              className={cn(
                "h-10 rounded-lg text-sm font-semibold transition-all",
                !signup
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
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
                "h-10 rounded-lg text-sm font-semibold transition-all",
                signup
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Create Account
            </button>
          </div>

          {signup ? (
            <div className="grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((r) => {
                const Icon = r.icon;
                const active = pickedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPickedRole(r.id)}
                    className={cn(
                      "flex flex-col items-start rounded-xl border p-2.5 text-left transition-all",
                      active
                        ? "border-primary bg-secondary/70 text-primary ring-1 ring-primary/30"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span className="mt-1.5 text-xs font-semibold text-foreground">{r.label}</span>
                    <span className="text-[11px] leading-tight text-muted-foreground">
                      {r.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Open workspace as (optional)
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                {(
                  [
                    ["keep", "Saved"],
                    ["seeker", "Seeker"],
                    ["employer", "Employer"],
                    ["both", "Both"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSignInRole(id)}
                    className={cn(
                      "h-9 rounded-lg border px-2 text-xs font-medium transition-colors",
                      signInRole === id
                        ? "border-primary bg-secondary text-primary"
                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!clerkReady ? (
            <div className="rounded-2xl border border-border bg-card p-6 text-center text-sm">
              <h3 className="text-base font-bold">Authentication setup incomplete</h3>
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
            <ClerkAuthCard signup={signup} targetRole={effectiveTargetRole} />
          )}

          <p className="text-center text-xs text-muted-foreground">
            Protected by Clerk authentication. By continuing, you agree to Joboka&apos;s zero-agent
            direct hiring principles.
          </p>
        </div>
      </main>
    </div>
  );
}
