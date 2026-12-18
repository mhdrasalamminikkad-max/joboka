import { Show, SignIn, SignUp } from "@clerk/tanstack-react-start";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { z } from "zod";
import { Logo } from "@/components/joboka/Logo";
import { Button } from "@/components/ui/button";
import { PENDING_ROLE_STORAGE_KEY } from "@/hooks/use-session";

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

function Login() {
  const { mode, role } = Route.useSearch();
  const signup = mode === "signup";

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (role === "seeker" || role === "employer" || role === "both") {
      try {
        window.sessionStorage.setItem(PENDING_ROLE_STORAGE_KEY, role);
      } catch {
        // Ignore storage errors
      }
    }
  }, [role]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <div className="mb-6 flex w-full max-w-[400px] items-center justify-between">
        <Link to="/" aria-label="Joboka home">
          <Logo />
        </Link>
        <Link
          to={signup ? "/login" : "/role"}
          className="text-sm font-medium text-primary hover:underline"
        >
          {signup ? "Sign in instead" : "Create account"}
        </Link>
      </div>

      <div className="w-full max-w-[400px]">
        <Show when="signed-in">
          <SignedInRedirect />
        </Show>

        <Show when="signed-out">
          {signup ? (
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
          )}
        </Show>
      </div>
    </div>
  );
}
