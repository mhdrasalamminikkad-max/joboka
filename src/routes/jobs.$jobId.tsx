import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import {
  Bookmark,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { BackButton, IconButton, VerifiedBadge } from "@/components/joboka/ui";
import { ReportDialog } from "@/components/joboka/ReportDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useAccountRole, useCandidate, useSession } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { jobDetailQuery } from "@/lib/career-queries";
import { formatINR } from "@/lib/joboka-types";
import { computeMatch, MATCH_WEIGHTS } from "@/lib/matching";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/jobs/$jobId")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(jobDetailQuery(params.jobId));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Job not found — Joboka" }, { name: "robots", content: "noindex" }],
      };
    const { job, company } = loaderData;
    const title = `${job.title} at ${company?.name ?? "Joboka"} — ${job.city}`;
    return {
      meta: [
        { title: `${title} | Joboka` },
        { name: "description", content: job.description.slice(0, 155) },
        { property: "og:title", content: title },
        { property: "og:description", content: job.description.slice(0, 155) },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-bold">This job is no longer available</h1>
        <Link to="/jobs" className="mt-3 inline-block font-semibold text-primary">
          Browse jobs
        </Link>
      </div>
    </div>
  ),
  errorComponent: () => <div className="p-6">Could not load this job.</div>,
  component: JobDetail,
});

function JobDetail() {
  const { job, company } = Route.useLoaderData();
  const session = useSession();
  const { isSeeker, isPureEmployer } = useAccountRole();
  const candidate = useCandidate();
  const { saved, toggleSaved, sendProposal, proposals } = useWorkspace();
  const [tab, setTab] = useState<"overview" | "company" | "match">("overview");
  const activeTab = !isSeeker && tab === "match" ? "overview" : tab;
  const [open, setOpen] = useState(false);
  const [intro, setIntro] = useState("");
  const [salary, setSalary] = useState(String(candidate.expectedSalary));
  const [availability, setAvailability] = useState("Immediately");
  const [err, setErr] = useState("");
  const match = computeMatch(candidate, job);
  const isSaved = saved.has(job.id);
  const alreadySent = proposals.some(
    (p) => p.jobId === job.id && p.direction === "sent" && p.status === "PENDING",
  );

  const submit = async () => {
    const text = intro.trim();
    const sal = Number(salary);
    if (text.length < 20) return setErr("Write at least 20 characters introducing yourself.");
    if (text.length > 1000) return setErr("Keep your introduction under 1000 characters.");
    if (!Number.isFinite(sal) || sal < 1000 || sal > 10000000)
      return setErr("Enter a valid monthly salary.");
    const r = await sendProposal({
      jobId: job.id,
      companyId: job.companyId,
      role: job.title,
      salary: `${formatINR(sal)} / month expected`,
      message: text,
      availability,
    });
    if (!r.ok) return setErr(r.reason ?? "Could not send.");
    setOpen(false);
    toast.success("Proposal sent", {
      description: `${company?.name ?? "The employer"} will be notified.`,
    });
  };

  return (
    <AppShell hideMobileNav>
      <div className="flex h-14 items-center px-4 lg:px-0">
        <BackButton fallback="/jobs" />
        <div className="ml-auto flex">
          {isSeeker && (
            <IconButton
              label={isSaved ? "Remove from saved" : "Save job"}
              onClick={() => void toggleSaved(job.id)}
            >
              <Bookmark className={cn("size-5", isSaved && "fill-primary text-primary")} />
            </IconButton>
          )}
          <IconButton
            label="Share job"
            onClick={() => {
              void navigator.clipboard?.writeText(window.location.href);
              toast("Link copied");
            }}
          >
            <Share2 className="size-5" />
          </IconButton>
        </div>
      </div>
      <div className="px-4 pb-28 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:px-0 lg:pb-10">
        <div className="min-w-0">
          <div className="flex gap-3">
            {company && <CompanyLogo variant={company.logo} className="size-14" />}
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold leading-tight">{job.title}</h1>
              <p className="text-muted-foreground">{company?.name}</p>
              {company?.verified && <VerifiedBadge className="mt-1" />}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden />
              {job.location}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden />
              Posted {job.postedDaysAgo} day{job.postedDaysAgo === 1 ? "" : "s"} ago
            </span>
            {job.closingDate && (
              <span>Closes {new Date(job.closingDate).toLocaleDateString("en-IN")}</span>
            )}
            <span>
              {job.vacanciesCount} opening{job.vacanciesCount === 1 ? "" : "s"}
            </span>
          </div>
          {job.isExpired && (
            <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs font-medium text-destructive">
              This vacancy has expired or closed unless renewed by the employer.
            </div>
          )}
          <dl className="mt-4 grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card text-sm">
            <div className="flex gap-2 p-3">
              <IndianRupee className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div>
                <dt className="sr-only">Salary</dt>
                <dd className="font-semibold">
                  {formatINR(job.salaryMin)} – {job.salaryMax.toLocaleString("en-IN")}
                </dd>
                <dd className="text-xs text-muted-foreground">per month</dd>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 p-3">
              <Briefcase className="size-4 text-muted-foreground" aria-hidden />
              <dt className="sr-only">Type</dt>
              <dd>{job.type}</dd>
            </div>
            <div className="flex flex-col items-center justify-center gap-1 p-3">
              <CalendarDays className="size-4 text-muted-foreground" aria-hidden />
              <dt className="sr-only">Experience</dt>
              <dd>
                {job.experienceMin} – {job.experienceMax} years
              </dd>
            </div>
          </dl>

          <div
            role="tablist"
            className={cn(
              "mt-5 grid border-b border-border",
              isSeeker ? "grid-cols-3" : "grid-cols-2",
            )}
          >
            {(isSeeker
              ? (["overview", "company", "match"] as const)
              : (["overview", "company"] as const)
            ).map((t) => (
              <button
                key={t}
                role="tab"
                aria-selected={activeTab === t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "-mb-px h-11 border-b-2 text-sm font-medium capitalize",
                  activeTab === t
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground",
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-5 py-5">
              <section>
                <h2 className="font-sans text-base font-semibold">Job description</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">
                  {job.description}
                </p>
              </section>
              <dl className="grid gap-3 rounded-xl border border-border bg-card p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Working conditions</dt>
                  <dd className="mt-0.5 font-medium">{job.workingConditions}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Expected hiring timeline</dt>
                  <dd className="mt-0.5 font-medium">{job.hiringTimeline}</dd>
                </div>
              </dl>
              <ReportDialog targetType="vacancy" targetRef={job.id} targetLabel={job.title} />
              {[
                ["Key responsibilities", job.responsibilities],
                ["Qualifications", job.qualifications],
                ["Benefits", job.benefits],
              ].map(([h, items]) => (
                <section key={h as string}>
                  <h2 className="font-sans text-base font-semibold">{h as string}</h2>
                  <ul className="mt-2 space-y-1.5">
                    {(items as string[]).map((r) => (
                      <li key={r} className="flex items-start gap-2 text-sm">
                        <CheckCircle2
                          className="mt-0.5 size-4 shrink-0 fill-primary text-primary-foreground"
                          aria-hidden
                        />
                        {r}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
              <section>
                <h2 className="font-sans text-base font-semibold">Skills</h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {job.requiredSkills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary"
                    >
                      {s}
                    </span>
                  ))}
                  {job.preferredSkills.map((s) => (
                    <span key={s} className="rounded-md border border-border px-2.5 py-1 text-xs">
                      {s} · preferred
                    </span>
                  ))}
                </div>
              </section>
              <section>
                <h2 className="font-sans text-base font-semibold">Work conditions</h2>
                <p className="mt-1.5 text-sm">
                  {job.workMode} · {job.type}
                </p>
              </section>
            </div>
          )}
          {activeTab === "company" && company && (
            <div className="space-y-3 py-5 text-sm">
              <p className="leading-relaxed">{company.about}</p>
              <dl className="divide-y divide-border rounded-xl border border-border bg-card">
                {[
                  ["Industry", company.industry],
                  ["Location", company.location],
                  ["Size", company.size],
                  ["Website", company.website],
                  ["Verification", company.verified ? "Verified employer" : "Verification pending"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 p-3">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
          {isSeeker && activeTab === "match" && (
            <div className="py-5">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-4xl font-bold text-primary">{match.score}%</span>
                <span className="text-sm text-muted-foreground">compatibility</span>
              </div>
              {!match.eligible && (
                <p className="mt-2 text-sm text-destructive">
                  A mandatory requirement isn't met, so this score is 0.
                </p>
              )}
              <ul className="mt-4 space-y-2">
                {match.reasons.map((r) => (
                  <li key={r.text} className="flex items-start gap-2 text-sm">
                    {r.ok ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    ) : (
                      <XCircle
                        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                    )}
                    {r.text}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 font-sans text-sm font-semibold">How this is scored</h3>
              <dl className="mt-2 space-y-2 text-sm">
                {(Object.keys(MATCH_WEIGHTS) as Array<keyof typeof MATCH_WEIGHTS>).map((k) => (
                  <div
                    key={k}
                    className="grid grid-cols-[110px_minmax(0,1fr)_56px] items-center gap-3"
                  >
                    <dt className="capitalize text-muted-foreground">{k}</dt>
                    <dd className="h-1.5 overflow-hidden rounded-full bg-secondary">
                      <span
                        className="block h-full bg-primary"
                        style={{ width: `${(match.breakdown[k] / MATCH_WEIGHTS[k]) * 100}%` }}
                      />
                    </dd>
                    <dd className="text-right tabular-nums">
                      {Math.round(match.breakdown[k])}/{MATCH_WEIGHTS[k]}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-muted-foreground">
                Compatibility is guidance, not a guarantee of employment. Plans never change your
                score.
              </p>
            </div>
          )}
        </div>
        <aside className="hidden lg:block">
          {isPureEmployer ? (
            <div className="sticky top-20 space-y-3 rounded-xl border border-border bg-card p-4">
              <p className="text-sm font-semibold">Employer Account</p>
              <p className="text-xs text-muted-foreground">
                You are signed in as an Employer. Manage your own vacancies and inspect matched
                candidates in Employer Hub.
              </p>
              <Button asChild size="lg" variant="outline" className="w-full">
                <Link to="/employer">Open Employer Hub</Link>
              </Button>
            </div>
          ) : (
            <div className="sticky top-20 space-y-3 rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">Your compatibility</p>
              <p className="font-display text-3xl font-bold text-primary">{match.score}%</p>
              <Button
                size="lg"
                className="w-full"
                disabled={alreadySent}
                onClick={() => setOpen(true)}
              >
                <Send /> {alreadySent ? "Proposal sent" : "Send Proposal"}
              </Button>
            </div>
          )}
        </aside>
      </div>

      {!isPureEmployer && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-border bg-card px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 lg:hidden">
          <Link
            to="/messages"
            aria-label="Messages"
            className="grid size-12 shrink-0 place-items-center rounded-[9px] border border-border"
          >
            <MessageSquare className="size-5" />
          </Link>
          <Button size="lg" className="flex-1" disabled={alreadySent} onClick={() => setOpen(true)}>
            <Send /> {alreadySent ? "Proposal sent" : "Send Proposal"}
          </Button>
        </div>
      )}

      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setErr("");
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Send proposal</DialogTitle>
            <DialogDescription>
              {job.title} · {company?.name}
            </DialogDescription>
          </DialogHeader>
          {!session ? (
            <div className="space-y-4 py-2 text-sm">
              <p className="text-muted-foreground">
                Please sign in with Clerk or Google to send a proposal with your Career ID.
              </p>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button asChild>
                  <Link to="/login">Sign in to continue</Link>
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                <label className="block text-sm font-medium">
                  Introduce yourself
                  <Textarea
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    rows={4}
                    maxLength={1000}
                    placeholder="Why are you a good fit for this role?"
                    className="mt-1.5"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-sm font-medium">
                    Expected salary (₹/month)
                    <input
                      inputMode="numeric"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value.replace(/\D/g, ""))}
                      className="mt-1.5 h-11 w-full rounded-[9px] border border-input bg-card px-3 text-sm"
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    Availability
                    <select
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[9px] border border-input bg-card px-3 text-sm"
                    >
                      <option>Immediately</option>
                      <option>15 days</option>
                      <option>30 days</option>
                      <option>60 days</option>
                    </select>
                  </label>
                </div>
                <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
                  Attached profile: {candidate.name}
                </p>
                {err && <p className="text-sm text-destructive">{err}</p>}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => void submit()}>
                  <Send /> Send Proposal
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
