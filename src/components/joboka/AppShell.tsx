import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Award,
  Bell,
  Briefcase,
  Crown,
  Home,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  CalendarDays,
  Bookmark,
  Building2,
  CreditCard,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "./Logo";
import { useAccountRole, useSession } from "@/hooks/use-session";
import { initials } from "@/lib/career";
import { useClerkConfigured } from "@/lib/clerk-context";
import { cn } from "@/lib/utils";
import { useWorkspace } from "@/hooks/use-workspace";

const primary = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/jobs", label: "Jobs", icon: Briefcase },
  { to: "/proposals", label: "Proposals", icon: Send },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/profile", label: "Profile", icon: User },
] as const;

const secondary = [
  { to: "/feed", label: "Career Feed", icon: Award },
  { to: "/employer", label: "Employer Hub", icon: Building2 },
  { to: "/elite", label: "Joboka Elite", icon: Crown },
  { to: "/founding", label: "Founding Programme", icon: ShieldCheck },
  { to: "/pricing", label: "Plans", icon: CreditCard },
  { to: "/about", label: "About Joboka", icon: Sparkles },
] as const;

function useActive() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (to: string) => path === to || path.startsWith(to + "/");
}

export function AppShell({
  children,
  hideMobileNav = false,
  wide = false,
}: {
  children: ReactNode;
  hideMobileNav?: boolean;
  wide?: boolean;
}) {
  const isActive = useActive();
  const clerkReady = useClerkConfigured();
  const session = useSession();
  const { isEmployer, isPureEmployer, isSeeker } = useAccountRole();
  const { proposals } = useWorkspace();
  const pending = proposals.filter(
    (p) => p.direction === "received" && p.status === "PENDING",
  ).length;
  const displayName = session?.profile.full_name || session?.email || "Guest";
  const accountLabel = session
    ? session.profile.account_type === "employer"
      ? "Employer"
      : session.profile.account_type === "both"
        ? "Seeker & Employer"
        : "Job seeker"
    : "Sign in to save";

  const primaryItems = isPureEmployer
    ? ([
        { to: "/home", label: "Home", icon: Home },
        { to: "/employer", label: "Employer Hub", icon: Building2 },
        { to: "/proposals", label: "Proposals", icon: Send },
        { to: "/messages", label: "Messages", icon: MessageSquare },
        { to: "/profile", label: "Account", icon: User },
      ] as const)
    : primary;

  const secondaryItems = [
    ...(isEmployer && !isPureEmployer
      ? ([{ to: "/employer", label: "Employer Hub", icon: Building2 }] as const)
      : []),
    ...(isPureEmployer
      ? ([{ to: "/jobs", label: "All Vacancies", icon: Briefcase }] as const)
      : []),
    { to: "/feed", label: "Career Feed", icon: Award },
    ...(isSeeker
      ? ([
          { to: "/saved", label: "Saved Jobs", icon: Bookmark },
          { to: "/elite", label: "Joboka Elite", icon: Crown },
        ] as const)
      : []),
    ...(isEmployer
      ? ([{ to: "/founding", label: "Founding Programme", icon: ShieldCheck }] as const)
      : []),
    { to: "/pricing", label: "Plans", icon: CreditCard },
    { to: "/about", label: "About Joboka", icon: Sparkles },
  ] as const;

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-card px-4 py-5 lg:flex">
        <Link to="/home" className="px-2">
          <Logo />
        </Link>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-0.5">
          {primaryItems.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                isActive(i.to) ? "bg-secondary text-primary" : "text-foreground hover:bg-muted",
              )}
            >
              <i.icon className="size-5" aria-hidden />
              <span className="flex-1">{i.label}</span>
              {i.to === "/proposals" && pending > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-[11px] font-semibold text-destructive-foreground">
                  {pending}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <p className="mt-8 px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          More
        </p>
        <nav aria-label="Secondary" className="mt-2 flex flex-col gap-0.5">
          {secondaryItems.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                isActive(i.to) ? "bg-secondary text-primary" : "text-foreground hover:bg-muted",
              )}
            >
              <i.icon className="size-5" aria-hidden />
              {i.label}
            </Link>
          ))}
          {session?.isAdmin && (
            <Link
              to="/admin"
              className={cn(
                "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                isActive("/admin") ? "bg-secondary text-primary" : "text-foreground hover:bg-muted",
              )}
            >
              <Settings className="size-5" aria-hidden />
              Admin Centre
            </Link>
          )}
        </nav>
        <Link
          to={session ? "/profile" : "/login"}
          className="mt-auto flex items-center gap-3 rounded-lg p-2 hover:bg-muted"
        >
          {session?.imageUrl ? (
            <img src={session.imageUrl} alt="" className="size-10 rounded-full object-cover" />
          ) : (
            <span
              className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary font-display text-sm font-bold text-primary"
              aria-hidden
            >
              {initials(displayName)}
            </span>
          )}
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{displayName}</span>
            <span className="block truncate text-xs text-muted-foreground">{accountLabel}</span>
          </span>
        </Link>
      </aside>

      <div className="min-w-0">
        {/* Desktop top bar */}
        <div className="sticky top-0 z-30 hidden h-16 items-center justify-end gap-2 border-b border-border bg-background/95 px-8 backdrop-blur lg:flex">
          <Link
            to="/proposals"
            aria-label="Notifications"
            className="relative grid size-11 place-items-center rounded-lg hover:bg-muted"
          >
            <Bell className="size-5" />
            {pending > 0 && (
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-destructive" />
            )}
          </Link>
          {clerkReady ? (
            <>
              <Show when="signed-in">
                <UserButton />
              </Show>
              <Show when="signed-out">
                <Link
                  to="/login"
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
                >
                  Sign in
                </Link>
              </Show>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
            >
              Sign in
            </Link>
          )}
        </div>
        <main
          className={cn(
            "mx-auto w-full pb-[calc(76px+env(safe-area-inset-bottom))] lg:px-8 lg:pb-10 lg:pt-2",
            wide ? "max-w-7xl" : "max-w-5xl",
            hideMobileNav && "pb-0",
          )}
        >
          {session && session.dbConnected === false && (
            <div className="mx-4 mt-3 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive lg:mx-0">
              You are signed in as <strong>{displayName}</strong>, but PostgreSQL is unavailable (
              {session.dbErrorCode ?? "DB_ERROR"}). Check <code>DATABASE_URL</code> in your server
              environment variables to save vacancies, proposals, and your Career ID.
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Mobile bottom nav */}
      {!hideMobileNav && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {primaryItems.map((i) => {
              const active = isActive(i.to);
              return (
                <li key={i.to}>
                  <Link
                    to={i.to}
                    className={cn(
                      "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                      active ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    <i.icon
                      className={cn("size-[22px]", active && "fill-primary/15")}
                      strokeWidth={active ? 2.2 : 1.8}
                      aria-hidden
                    />
                    {i.label}
                    {i.to === "/proposals" && pending > 0 && (
                      <span
                        className="absolute left-1/2 top-2.5 ml-2 size-2 rounded-full bg-destructive"
                        aria-label={`${pending} new`}
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}

export const quickIcons = { Briefcase, Send, CalendarDays, Bookmark, Building2, Settings };
