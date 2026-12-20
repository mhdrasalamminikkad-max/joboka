import { Show, UserButton } from "@clerk/tanstack-react-start";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Award,
  Bell,
  Briefcase,
  Crown,
  Home,
  Menu,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  User,
  Bookmark,
  Building2,
  CreditCard,
  Settings,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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

function useSecondaryItems() {
  const { isEmployer, isPureEmployer, isSeeker } = useAccountRole();
  return [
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
}

export function NotificationsButton() {
  const nav = useNavigate();
  const { proposals, notifications, markNotificationsRead } = useWorkspace();
  const pending = proposals.filter(
    (p) => p.direction === "received" && p.status === "PENDING",
  ).length;
  const unreadCount = notifications.filter((n) => !n.read).length;
  const totalUnread = unreadCount + pending;

  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open && unreadCount > 0) {
          void markNotificationsRead();
        }
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-11 place-items-center rounded-lg hover:bg-muted"
        >
          <Bell className="size-5" />
          {totalUnread > 0 && (
            <span className="absolute right-2.5 top-2.5 size-2 rounded-full bg-destructive" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Notifications</span>
          {pending > 0 && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
              {pending} pending proposal{pending === 1 ? "" : "s"}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length === 0 ? (
          <div className="px-3 py-4 text-center text-xs text-muted-foreground">
            You&apos;re all caught up.
          </div>
        ) : (
          notifications.slice(0, 6).map((n) => (
            <DropdownMenuItem
              key={n.id}
              onSelect={() => {
                void nav({ to: (n.link || "/proposals") as "/proposals" });
              }}
              className="flex flex-col items-start gap-0.5 py-2.5"
            >
              <span className="flex w-full items-center justify-between gap-2 text-xs font-semibold">
                <span className="truncate">{n.title}</span>
                <span className="shrink-0 font-normal text-muted-foreground">{n.createdAt}</span>
              </span>
              {n.body && (
                <span className="line-clamp-2 text-xs text-muted-foreground">{n.body}</span>
              )}
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void nav({ to: "/proposals" })}>
          View proposals
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function MobileMoreSheet() {
  const [open, setOpen] = useState(false);
  const isActive = useActive();
  const session = useSession();
  const secondaryItems = useSecondaryItems();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open menu"
          className="grid size-11 place-items-center rounded-lg hover:bg-muted lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-4">
        <SheetHeader className="px-2 pb-2 text-left">
          <SheetTitle>
            <Logo size="sm" />
          </SheetTitle>
        </SheetHeader>
        <nav aria-label="Explore Joboka" className="mt-4 flex flex-col gap-1">
          {secondaryItems.map((i) => (
            <Link
              key={i.to}
              to={i.to}
              onClick={() => setOpen(false)}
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
              onClick={() => setOpen(false)}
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
      </SheetContent>
    </Sheet>
  );
}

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
  const { isPureEmployer } = useAccountRole();
  const secondaryItems = useSecondaryItems();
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
          <NotificationsButton />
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
