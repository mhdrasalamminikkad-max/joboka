import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Button } from "@/components/ui/button";
import { useClerkConfigured } from "@/lib/clerk-context";

export function PublicHeader() {
  const clerkReady = useClerkConfigured();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-6">
        <Link to="/" aria-label="Joboka home">
          <Logo size="sm" />
        </Link>
        <nav
          aria-label="Primary"
          className="hidden flex-1 items-center gap-6 text-sm font-medium text-foreground md:flex"
        >
          <Link to="/jobs" className="hover:text-primary">
            Find Jobs
          </Link>
          <Link to="/feed" className="hover:text-primary">
            Career Feed
          </Link>
          <Link to="/founding" className="hover:text-primary">
            Founding Employers
          </Link>
          <Link to="/elite" className="hover:text-primary">
            Joboka Elite
          </Link>
          <Link to="/pricing" className="hover:text-primary">
            Pricing
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {clerkReady ? (
            <>
              <Show when="signed-out">
                <Button asChild variant="ghost" size="sm">
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button asChild size="sm">
                  <Link to="/login" search={{ mode: "signup" }}>
                    Create Account
                  </Link>
                </Button>
              </Show>
              <Show when="signed-in">
                <Button asChild variant="ghost" size="sm">
                  <Link to="/home">Dashboard</Link>
                </Button>
                <UserButton />
              </Show>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/login" search={{ mode: "signup" }}>
                  Create Account
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-primary-deep text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4 md:px-6">
        <div>
          <Logo light size="sm" />
          <p className="mt-3 text-sm text-primary-foreground/70">Your Career. Your Match.</p>
          <p className="mt-1 text-sm text-primary-foreground/70">Made in Kerala.</p>
        </div>
        {[
          {
            h: "Professionals",
            l: [
              ["Find Jobs", "/jobs"],
              ["Joboka Elite", "/elite"],
              ["Plans", "/pricing"],
            ],
          },
          {
            h: "Employers",
            l: [
              ["Hire Talent", "/role"],
              ["Employer plans", "/pricing"],
            ],
          },
          {
            h: "Company",
            l: [
              ["About", "/about"],
              ["Sign In", "/login"],
            ],
          },
        ].map((c) => (
          <div key={c.h}>
            <p className="text-sm font-semibold">{c.h}</p>
            <ul className="mt-3 space-y-2 text-sm text-primary-foreground/70">
              {c.l.map(([t, to]) => (
                <li key={t}>
                  <Link to={to as "/"} className="hover:text-primary-foreground">
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/60">
        © 2026 Joboka. Compatibility scores are guidance, not a guarantee of employment.
      </p>
    </footer>
  );
}
