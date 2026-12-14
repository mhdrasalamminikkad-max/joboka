import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, Bookmark, Briefcase, CalendarDays, Menu, Search, Send, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/joboka/AppShell";
import { Logo } from "@/components/joboka/Logo";
import { EliteBanner } from "@/components/joboka/EliteBanner";
import { JobCard } from "@/components/joboka/JobCard";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { DemoNotice } from "@/components/joboka/ui";
import { Progress } from "@/components/ui/progress";
import { demoCandidate, getCompany, jobs } from "@/lib/demo-data";
import { useDemoStore } from "@/lib/demo-store";
import { computeMatch } from "@/lib/matching";
import anjali from "@/assets/anjali_portrait.jpg.asset.json";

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
  const { proposals, saved, conversations } = useDemoStore();
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const pending = proposals.filter((p) => p.direction === "received" && p.status === "PENDING");
  const interviews = conversations.flatMap((c) => c.messages.filter((m) => m.interview && m.interview.status !== "DECLINED").map((m) => ({ c, m })));
  const recommended = jobs
    .filter((j) => !j.elite)
    .map((j) => ({ j, s: computeMatch(demoCandidate, j).score }))
    .sort((a, b) => b.s - a.s)
    .slice(0, 4);

  const quick = [
    { to: "/jobs", label: "Jobs", icon: Briefcase, n: 0 },
    { to: "/proposals", label: "Proposals", icon: Send, n: pending.length },
    { to: "/messages", label: "Interviews", icon: CalendarDays, n: interviews.filter((i) => i.m.interview?.status === "PENDING").length },
    { to: "/saved", label: "Saved", icon: Bookmark, n: 0 },
  ] as const;

  return (
    <AppShell>
      <header className="flex h-14 items-center gap-2 px-3 lg:hidden">
        <Link to="/about" aria-label="Menu" className="grid size-11 place-items-center rounded-lg"><Menu className="size-6" /></Link>
        <Logo size="sm" />
        <Link to="/proposals" aria-label="Notifications" className="relative ml-auto grid size-11 place-items-center rounded-lg">
          <Bell className="size-6" />
          {pending.length > 0 && <span className="absolute right-3 top-2.5 size-2 rounded-full bg-destructive" />}
        </Link>
        <Link to="/profile" aria-label="My profile"><img src={anjali.url} alt="" className="size-9 rounded-full object-cover" /></Link>
      </header>

      <div className="px-4 lg:px-0">
        <h1 className="mt-2 text-[26px] font-bold leading-tight lg:mt-6 lg:text-3xl">{greeting()},<br className="lg:hidden" /> {demoCandidate.firstName}</h1>
        <p className="mt-1 text-muted-foreground">Let's find your next opportunity.</p>

        <form onSubmit={(e) => { e.preventDefault(); nav({ to: "/jobs", search: { q: q || undefined } }); }} className="mt-4 flex gap-2">
          <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-[9px] border border-input bg-card px-3.5">
            <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search jobs, companies or skills</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search jobs, companies or skills" className="min-w-0 flex-1 bg-transparent text-sm outline-hidden" />
          </label>
          <Link to="/jobs" aria-label="Filters" className="grid size-12 shrink-0 place-items-center rounded-[9px] border border-input bg-card"><SlidersHorizontal className="size-5" /></Link>
        </form>

        <nav aria-label="Quick actions" className="mt-5 grid grid-cols-4 gap-3 lg:max-w-xl">
          {quick.map((qa) => (
            <Link key={qa.label} to={qa.to} className="flex flex-col items-center gap-2 text-xs font-medium">
              <span className="relative grid size-14 place-items-center rounded-xl bg-secondary text-primary">
                <qa.icon className="size-6" strokeWidth={1.8} />
                {qa.n > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-destructive text-[11px] font-semibold text-destructive-foreground">{qa.n}</span>}
              </span>
              {qa.label}{qa.label === "Saved" && saved.size > 0 ? ` (${saved.size})` : ""}
            </Link>
          ))}
        </nav>

        <div className="mt-6"><EliteBanner /></div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Recommended for you</h2>
              <Link to="/jobs" search={{ tab: "recommended" }} className="grid h-11 place-items-center text-sm font-semibold text-primary">See All</Link>
            </div>
            <div className="mt-1 grid gap-3">
              {recommended.map(({ j, s }) => <JobCard key={j.id} job={j} score={s} />)}
            </div>
            <DemoNotice className="mt-4" />
          </section>
          <aside className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between text-sm font-semibold"><span>Profile Completion</span><span>85%</span></div>
              <Progress value={85} className="mt-3 h-2 bg-secondary [&>div]:bg-primary" />
              <Link to="/profile" className="mt-3 inline-block text-sm font-medium text-primary">Add a portfolio link to reach 100%</Link>
            </section>
            <section>
              <h2 className="text-lg font-bold">Recent proposals</h2>
              <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-card">
                {pending.slice(0, 3).map((p) => {
                  const c = getCompany(p.companyId);
                  return (
                    <li key={p.id}>
                      <Link to="/proposals" className="flex items-center gap-3 p-3 hover:bg-muted/60">
                        {c && <CompanyLogo variant={c.logo} className="size-9" />}
                        <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{c?.name}</span><span className="block truncate text-xs text-muted-foreground">{p.role}</span></span>
                        <span className="text-xs text-muted-foreground">{p.when}</span>
                      </Link>
                    </li>
                  );
                })}
                {pending.length === 0 && <li className="p-4 text-sm text-muted-foreground">No new proposals right now.</li>}
              </ul>
            </section>
            {interviews.length > 0 && (
              <section>
                <h2 className="text-lg font-bold">Upcoming interviews</h2>
                {interviews.map(({ c, m }) => (
                  <Link key={m.id} to="/messages" search={{ c: c.id }} className="mt-2 flex gap-3 rounded-xl border border-border bg-card p-3 hover:bg-muted/60">
                    <CalendarDays className="size-5 text-primary" aria-hidden />
                    <span className="text-sm"><span className="block font-semibold">{getCompany(c.companyId)?.name}</span><span className="text-muted-foreground">{m.interview?.date} · {m.interview?.time}</span></span>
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
