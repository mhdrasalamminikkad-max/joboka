import { Show, UserButton } from "@clerk/tanstack-react-start";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bell,
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Menu,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/joboka/AppShell";
import { Logo } from "@/components/joboka/Logo";
import { EliteBanner } from "@/components/joboka/EliteBanner";
import { JobCard } from "@/components/joboka/JobCard";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { PostJobDialog } from "@/components/joboka/PostJobDialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useCandidate, useSession } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { completion, initials } from "@/lib/career";
import { useClerkConfigured } from "@/lib/clerk-context";
import { computeMatch, evaluateAutopilotMatch } from "@/lib/matching";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Home — Joboka" },
      { name: "description", content: "Your Joboka dashboard." },
      { property: "og:title", content: "Home — Joboka" },
      { property: "og:description", content: "Your Joboka dashboard." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HomePage,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function HomePage() {
  const clerkReady = useClerkConfigured();
  const session = useSession();
  const candidate = useCandidate();
  const {
    jobs,
    getCompany,
    proposals,
    saved,
    conversations,
    notifications,
    markNotificationsRead,
  } = useWorkspace();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const pending = proposals.filter((p) => p.direction === "received" && p.status === "PENDING");
  const interviews = conversations.flatMap((c) =>
    c.messages
      .filter((m) => m.interview && m.interview.status !== "DECLINED")
      .map((m) => ({ c, m })),
  );
  const recommended = jobs
    .filter((j) => !j.elite)
    .map((j) => ({ j, s: computeMatch(candidate, j).score }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4);
  const autopilotMatches = candidate.autopilotEnabled
    ? jobs
        .map((j) => {
          const company = getCompany(j.companyId);
          return { j, company, evalResult: evaluateAutopilotMatch(candidate, j, company?.name) };
        })
        .filter((x) => x.evalResult.matched)
        .sort((a, b) => b.evalResult.match.score - a.evalResult.match.score)
        .slice(0, 3)
    : [];
  const unreadNotifications = notifications.filter((n) => !n.read);
  const profileCompletion = session ? completion(session.profile, []) : null;
  const completionPct = profileCompletion ? profileCompletion.percent : 0;

  const quick = [
    { to: "/jobs", label: "Jobs", icon: Briefcase, n: 0 },
    { to: "/proposals", label: "Proposals", icon: Send, n: pending.length },
    {
      to: "/messages",
      label: "Interviews",
      icon: CalendarDays,
      n: interviews.filter((i) => i.m.interview?.status === "PENDING").length,
    },
    { to: "/saved", label: "Saved", icon: Bookmark, n: 0 },
  ] as const;

  return (
    <AppShell>
      <header className="flex h-14 items-center gap-2 px-3 lg:hidden">
        <Link to="/about" aria-label="Menu" className="grid size-11 place-items-center rounded-lg">
          <Menu className="size-6" />
        </Link>
        <Logo size="sm" />
        <Link
          to="/proposals"
          aria-label="Notifications"
          className="relative ml-auto grid size-11 place-items-center rounded-lg"
        >
          <Bell className="size-6" />
          {pending.length > 0 && (
            <span className="absolute right-3 top-2.5 size-2 rounded-full bg-destructive" />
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
                aria-label="Sign in"
                className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold text-primary"
              >
                {initials(candidate.name)}
              </Link>
            </Show>
          </>
        ) : (
          <Link
            to="/login"
            aria-label="Sign in"
            className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold text-primary"
          >
            {initials(candidate.name)}
          </Link>
        )}
      </header>

      <div className="px-4 lg:px-0">
        <h1 className="mt-2 text-[26px] font-bold leading-tight lg:mt-6 lg:text-3xl">
          {greeting()},<br className="lg:hidden" /> {candidate.firstName}
        </h1>
        <p className="mt-1 text-muted-foreground">Let's find your next opportunity.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            nav({ to: "/jobs", search: { q: q || undefined } });
          }}
          className="mt-4 flex gap-2"
        >
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[9px] border border-input bg-card px-3.5">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search jobs, companies or skills</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search jobs, companies or skills"
              className="min-w-0 flex-1 bg-transparent text-sm outline-hidden"
            />
          </label>
          <Link
            to="/jobs"
            aria-label="Filters"
            className="grid size-12 shrink-0 place-items-center rounded-[9px] border border-input bg-card"
          >
            <SlidersHorizontal className="size-5" />
          </Link>
        </form>

        <nav aria-label="Quick actions" className="mt-5 grid grid-cols-4 gap-3 lg:max-w-xl">
          {quick.map((qa) => (
            <Link
              key={qa.label}
              to={qa.to}
              className="flex flex-col items-center gap-2 text-xs font-medium"
            >
              <span className="relative grid size-14 place-items-center rounded-xl bg-secondary text-primary">
                <qa.icon className="size-6" strokeWidth={1.8} />
                {qa.n > 0 && (
                  <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-destructive text-[11px] font-semibold text-destructive-foreground">
                    {qa.n}
                  </span>
                )}
              </span>
              {qa.label}
              {qa.label === "Saved" && saved.size > 0 ? ` (${saved.size})` : ""}
            </Link>
          ))}
        </nav>

        <div className="mt-6">
          <EliteBanner />
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Recommended for you</h2>
              <Link
                to="/jobs"
                search={{ tab: "recommended" }}
                className="grid h-11 place-items-center text-sm font-semibold text-primary"
              >
                See All
              </Link>
            </div>
            <div className="mt-1 grid gap-3">
              {recommended.map(({ j, s }) => (
                <JobCard key={j.id} job={j} score={s} />
              ))}
              {recommended.length === 0 && (
                <div className="rounded-xl border border-dashed border-border bg-card p-6 text-center">
                  <p className="font-semibold">No jobs published yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Post an opening as an employer or browse live vacancies once listed.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <PostJobDialog trigger={<Button size="sm">Post a job</Button>} />
                    <Button asChild size="sm" variant="outline">
                      <Link to="/jobs">Browse jobs</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </section>
          <aside className="space-y-6">
            {session && (
              <section className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-sm font-semibold">
                    <Sparkles className="size-4 text-primary" aria-hidden />
                    Career Autopilot
                  </span>
                  <Link to="/profile" className="text-xs font-medium text-primary hover:underline">
                    Settings
                  </Link>
                </div>
                {!candidate.autopilotEnabled ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Paused. Turn on Career Autopilot in your Career ID to receive explainable role
                    discoveries privately.
                  </p>
                ) : autopilotMatches.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Active. No current vacancies match your minimum Autopilot thresholds yet.
                  </p>
                ) : (
                  <ul className="mt-3 space-y-2.5">
                    {autopilotMatches.map(({ j, evalResult }) => (
                      <li key={j.id} className="rounded-lg border border-border p-2.5 text-xs">
                        <Link
                          to="/jobs/$jobId"
                          params={{ jobId: j.id }}
                          className="font-semibold text-foreground hover:text-primary"
                        >
                          {j.title} · {evalResult.match.score}%
                        </Link>
                        <ul className="mt-1 space-y-0.5 text-muted-foreground">
                          {evalResult.autopilotReasons.slice(0, 2).map((reason) => (
                            <li key={reason} className="flex items-center gap-1">
                              <CheckCircle2 className="size-3 shrink-0 text-primary" aria-hidden />
                              {reason}
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
            {unreadNotifications.length > 0 && (
              <section className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">
                    Notifications ({unreadNotifications.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() => void markNotificationsRead()}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Mark read
                  </button>
                </div>
                <ul className="mt-2 space-y-2 text-xs">
                  {unreadNotifications.slice(0, 3).map((n) => (
                    <li key={n.id} className="rounded-lg bg-muted/50 p-2">
                      <p className="font-semibold">{n.title}</p>
                      <p className="text-muted-foreground">{n.body}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            <section className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Profile Completion</span>
                <span>{completionPct}%</span>
              </div>
              <Progress
                value={completionPct}
                className="mt-3 h-2 bg-secondary [&>div]:bg-primary"
              />
              <Link
                to={session ? "/profile" : "/login"}
                className="mt-3 inline-block text-sm font-medium text-primary"
              >
                {session
                  ? (profileCompletion?.missing[0] ?? "Complete your Career ID to boost matches")
                  : "Sign in to create your Career ID"}
              </Link>
            </section>
            <section>
              <h2 className="text-lg font-bold">Recent proposals</h2>
              <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-card">
                {pending.slice(0, 3).map((p) => {
                  const c = getCompany(p.companyId);
                  return (
                    <li key={p.id}>
                      <Link
                        to="/proposals"
                        className="flex items-center gap-3 p-3 hover:bg-muted/60"
                      >
                        {c && <CompanyLogo variant={c.logo} className="size-9" />}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold">{c?.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {p.role}
                          </span>
                        </span>
                        <span className="text-xs text-muted-foreground">{p.when}</span>
                      </Link>
                    </li>
                  );
                })}
                {pending.length === 0 && (
                  <li className="p-4 text-sm text-muted-foreground">No new proposals right now.</li>
                )}
              </ul>
            </section>
            {interviews.length > 0 && (
              <section>
                <h2 className="text-lg font-bold">Upcoming interviews</h2>
                {interviews.map(({ c, m }) => (
                  <Link
                    key={m.id}
                    to="/messages"
                    search={{ c: c.id }}
                    className="mt-2 flex gap-3 rounded-xl border border-border bg-card p-3 hover:bg-muted/60"
                  >
                    <CalendarDays className="size-5 text-primary" aria-hidden />
                    <span className="text-sm">
                      <span className="block font-semibold">{getCompany(c.companyId)?.name}</span>
                      <span className="text-muted-foreground">
                        {m.interview?.date} · {m.interview?.time}
                      </span>
                    </span>
                  </Link>
                ))}
              </section>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
