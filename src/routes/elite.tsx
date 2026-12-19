import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, Crown, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { JobCard } from "@/components/joboka/JobCard";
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
import { useAccountRole, useSession } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { applyForEliteFn, getEliteStatusFn } from "@/lib/ecosystem-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/elite")({
  head: () => ({
    meta: [
      { title: "Joboka Elite — Confidential executive recruitment" },
      {
        name: "description",
        content:
          "Joboka Elite connects verified senior professionals with executive recruiters, privately.",
      },
      { property: "og:title", content: "Joboka Elite" },
      { property: "og:description", content: "Confidential executive recruitment in Kerala." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Elite,
});

function Elite() {
  const session = useSession();
  const { isPureEmployer } = useAccountRole();
  const qc = useQueryClient();
  const { jobs } = useWorkspace();
  const eliteJobs = jobs.filter((j) => j.elite);
  const [applyOpen, setApplyOpen] = useState(false);
  const [leadershipSummary, setLeadershipSummary] = useState("");
  const [achievementsSummary, setAchievementsSummary] = useState("");
  const [executivePreferences, setExecutivePreferences] = useState("");
  const [confidentialMode, setConfidentialMode] = useState(true);

  const { data: eliteStatus } = useQuery({
    queryKey: ["elite-status", session?.userId],
    enabled: Boolean(session),
    queryFn: () => getEliteStatusFn(),
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      applyForEliteFn({
        data: {
          leadershipSummary: leadershipSummary.trim(),
          achievementsSummary: achievementsSummary.trim(),
          executivePreferences: executivePreferences.trim(),
          confidentialMode,
        },
      }),
    onSuccess: () => {
      toast.success("Elite application submitted for achievement review");
      setApplyOpen(false);
      void qc.invalidateQueries({ queryKey: ["elite-status"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit application."),
  });

  return (
    <div>
      <PublicHeader />
      <section className="bg-elite text-elite-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
          <Crown className="size-10 text-gold" strokeWidth={1.5} aria-hidden />
          <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight md:text-5xl">
            Executive careers, handled discreetly.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-elite-foreground/75">
            For CEOs, CFOs, CTOs, directors, chartered accountants and senior specialists. Elite
            status is earned through verified credentials — never bought.
          </p>
          {session ? (
            isPureEmployer ? (
              <Link
                to="/employer"
                className="mt-8 inline-flex h-12 items-center rounded-[9px] bg-gold px-6 text-sm font-semibold text-elite"
              >
                Recruit Senior &amp; Executive Talent
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setApplyOpen(true)}
                className="mt-8 inline-flex h-12 items-center rounded-[9px] bg-gold px-6 text-sm font-semibold text-elite"
              >
                {eliteStatus?.application
                  ? `Elite status: ${eliteStatus.application.status}`
                  : "Apply for Elite verification"}
              </button>
            )
          ) : (
            <Link
              to="/role"
              className="mt-8 inline-flex h-12 items-center rounded-[9px] bg-gold px-6 text-sm font-semibold text-elite"
            >
              Apply for Elite
            </Link>
          )}
        </div>
      </section>

      {session && !isPureEmployer && eliteStatus && (
        <section className="mx-auto max-w-6xl px-4 pt-10 md:px-6">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">
                Your Transparent Elite Eligibility ({eliteStatus.eligibility.points}/3 checks)
              </h2>
              <span className="text-xs text-muted-foreground">
                Independent of paid plans — reviewed strictly on credentials
              </span>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {eliteStatus.eligibility.checks.map((c) => (
                <li key={c.label} className="flex items-center gap-2">
                  <CheckCircle2
                    className={cn(
                      "size-4 shrink-0",
                      c.ok ? "text-primary" : "text-muted-foreground/40",
                    )}
                    aria-hidden
                  />
                  <span className={c.ok ? "text-foreground" : "text-muted-foreground"}>
                    {c.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-3 md:px-6">
        {[
          [
            EyeOff,
            "Anonymous discovery",
            "Recruiters see your expertise, not your name, until you choose to disclose it.",
          ],
          [
            Lock,
            "Hidden current employer",
            "Block specific companies and keep your current employer out of view.",
          ],
          [
            ShieldCheck,
            "Verified on both sides",
            "Every Elite professional and executive recruiter is credential-checked.",
          ],
        ].map(([I, t, d]) => {
          const Icon = I as typeof Lock;
          return (
            <div key={t as string} className="border-t-2 border-gold pt-4">
              <Icon className="size-6 text-foreground" aria-hidden />
              <h2 className="mt-3 font-sans text-base font-semibold">{t as string}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{d as string}</p>
            </div>
          );
        })}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Elite opportunities</h2>
          <Link to="/jobs" search={{ tab: "elite" }} className="text-sm font-semibold text-primary">
            See all
          </Link>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {eliteJobs.map((j) => (
            <JobCard key={j.id} job={j} />
          ))}
        </div>
        {eliteJobs.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-card p-6 text-center text-sm text-muted-foreground">
            No senior ₹12 LPA+ roles posted yet. Verified employers can publish senior openings from
            the Jobs page.
          </div>
        )}
      </section>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for JOBOKA Elite</DialogTitle>
            <DialogDescription>
              Evaluated strictly on leadership history and verified credentials — never membership
              fees.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Leadership experience summary
              <Textarea
                rows={3}
                value={leadershipSummary}
                onChange={(e) => setLeadershipSummary(e.target.value)}
                placeholder="Roles held, team sizes led, P&L or architecture ownership..."
                className="mt-1.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Key verified achievements
              <Textarea
                rows={3}
                value={achievementsSummary}
                onChange={(e) => setAchievementsSummary(e.target.value)}
                placeholder="Major launches, turnarounds, credentials, or patents..."
                className="mt-1.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Confidential executive preferences
              <Textarea
                rows={2}
                value={executivePreferences}
                onChange={(e) => setExecutivePreferences(e.target.value)}
                placeholder="Board advisory, CXO mandates, target industries..."
                className="mt-1.5"
              />
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={confidentialMode}
                onChange={(e) => setConfidentialMode(e.target.checked)}
                className="size-4 accent-[var(--primary)]"
              />
              Enable confidential executive discovery (name hidden until disclosure)
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button disabled={applyMutation.isPending} onClick={() => applyMutation.mutate()}>
              {applyMutation.isPending ? "Submitting…" : "Submit Application"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <PublicFooter />
    </div>
  );
}
