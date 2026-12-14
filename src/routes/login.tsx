import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/joboka/Logo";
import { Button } from "@/components/ui/button";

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

const loginSchema = z.object({
  id: z.string().trim().min(1, "Enter your email or mobile number").max(255).refine((v) => /^\S+@\S+\.\S+$/.test(v) || /^(\+91)?[6-9]\d{9}$/.test(v.replace(/\s/g, "")), "Enter a valid email or 10-digit mobile number"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

function Field({ icon: Icon, error, children }: { icon: typeof Mail; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div>
      <div className={`flex h-12 items-center gap-3 rounded-[9px] border bg-card px-3.5 focus-within:ring-1 focus-within:ring-ring ${error ? "border-destructive" : "border-input"}`}>
        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        {children}
      </div>
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Login() {
  const { mode, role } = Route.useSearch();
  const signup = mode === "signup";
  const nav = useNavigate();
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = loginSchema.safeParse({ id, password });
    const errs: Record<string, string> = {};
    if (!r.success) r.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message; });
    if (signup && name.trim().length < 2) errs["name"] = "Enter your full name";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    toast.info("Demo mode", { description: "Real accounts are being connected next. Opening the demo workspace." });
    nav({ to: role === "employer" ? "/home" : "/home" });
  };

  return (
    <div className="flex min-h-dvh justify-center bg-card md:items-center md:bg-background">
      <div className="w-full max-w-md px-5 pb-8 pt-8 md:rounded-2xl md:border md:border-border md:bg-card md:p-8">
        <Link to="/" aria-label="Joboka home"><Logo /></Link>
        <h1 className="mt-6 text-[28px] font-bold">{signup ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-1 text-muted-foreground">{signup ? "Join Joboka in under a minute" : "Sign in to continue to your account"}</p>
        <form onSubmit={submit} noValidate className="mt-6 space-y-3">
          {signup && (
            <Field icon={User} error={errors["name"]}>
              <label htmlFor="name" className="sr-only">Full name</label>
              <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
            </Field>
          )}
          <Field icon={Mail} error={errors["id"]}>
            <label htmlFor="id" className="sr-only">Email or mobile number</label>
            <input id="id" value={id} onChange={(e) => setId(e.target.value)} placeholder="Email or mobile number" autoComplete="username" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
          </Field>
          <Field icon={Lock} error={errors["password"]}>
            <label htmlFor="pw" className="sr-only">Password</label>
            <input id="pw" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" autoComplete={signup ? "new-password" : "current-password"} className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
            <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"} className="-mr-2 grid size-10 place-items-center text-muted-foreground">
              {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
            </button>
          </Field>
          {!signup && (
            <div className="text-right">
              <button type="button" onClick={() => toast("Password reset", { description: "Reset emails will be available once accounts are connected." })} className="text-sm font-medium text-primary">Forgot password?</button>
            </div>
          )}
          {signup && (
            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <input type="checkbox" required className="mt-0.5 size-4 accent-[var(--primary)]" />
              I agree to Joboka's terms and privacy policy, and consent to my profile being shown according to my visibility settings.
            </label>
          )}
          <Button type="submit" size="lg" className="w-full">{signup ? "Create account" : "Sign In"}</Button>
        </form>
        <div className="my-5 flex items-center gap-3 text-sm text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or continue with <span className="h-px flex-1 bg-border" />
        </div>
        <Button variant="outline" size="lg" className="w-full font-medium" onClick={() => toast("Google sign-in", { description: "Google sign-in is being connected in the next stage." })}>
          <GoogleG /> Continue with Google
        </Button>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          {signup ? "Already have an account? " : "Don't have an account? "}
          <Link to={signup ? "/login" : "/role"} className="font-semibold text-primary">{signup ? "Sign In" : "Sign Up"}</Link>
        </p>
      </div>
    </div>
  );
}
