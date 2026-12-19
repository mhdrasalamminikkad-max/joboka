import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  BadgeCheck,
  Building2,
  CalendarDays,
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { PostJobDialog } from "@/components/joboka/PostJobDialog";
import { PageHeader, VerifiedBadge } from "@/components/joboka/ui";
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
import { useAccountRole } from "@/hooks/use-session";
import { splitList } from "@/lib/career";
import { updateProfileFn } from "@/lib/career-fns";
import {
  getEmployerWorkspaceFn,
  renewJobFn,
  scheduleInterviewFn,
  sendEmployerInviteFn,
  submitCompanyVerificationFn,
  updateEmployerCandidateStageFn,
} from "@/lib/ecosystem-fns";
import { PIPELINE_STAGE_LABEL, type PipelineStage } from "@/lib/joboka-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/employer")({
  head: () => ({
    meta: [{ title: "Employer Dashboard — Joboka" }, { name: "robots", content: "noindex" }],
  }),
  component: EmployerDashboard,
});

const field = "mt-1.5 h-10 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

function EmployerDashboard() {
  const qc = useQueryClient();
  const { isEmployer, isPureSeeker } = useAccountRole();
  const [selectedJobId, setSelectedJobId] = useState<string | undefined>(undefined);
  const [stageFilter, setStageFilter] = useState<
    "all" | "requirement_compatible" | "salary_compatible" | "shortlisted" | "potential"
  >("all");
  const [inviteTarget, setInviteTarget] = useState<{ userId: string; name: string } | null>(null);
  const [inviteMsg, setInviteMsg] = useState("");
  const [interviewProposalId, setInterviewProposalId] = useState<string | null>(null);
  const [ivForm, setIvForm] = useState({
    date: "",
    time: "11:00 AM",
    mode: "Video Call" as "Video Call" | "In-Person Office" | "Phone Screen",
    location: "Google Meet link sent in chat",
  });
  const [verifyCompanyId, setVerifyCompanyId] = useState<string | null>(null);
  const [verifyForm, setVerifyForm] = useState({
    registrationNumber: "",
    verificationDocRef: "",
    culture: "",
    benefits: "",
    authorizedRecruiters: "",
  });

  const { data, isPending } = useQuery({
    queryKey: ["employer-workspace", selectedJobId],
    enabled: isEmployer,
    queryFn: () => getEmployerWorkspaceFn({ data: { selectedJobId } }),
  });

  const switchRoleMutation = useMutation({
    mutationFn: () => updateProfileFn({ data: { account_type: "employer" } }),
    onSuccess: () => {
      toast.success("Switched account to Employer");
      void qc.invalidateQueries({ queryKey: ["session"] });
      void qc.invalidateQueries({ queryKey: ["employer-workspace"] });
    },
    onError: () => toast.error("Could not update account role."),
  });

  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["employer-workspace"] }),
      qc.invalidateQueries({ queryKey: ["marketplace"] }),
    ]);

  const stageMutation = useMutation({
    mutationFn: (vars: {
      proposalId: string;
      stage:
        | "viewed"
        | "under_review"
        | "shortlisted"
        | "interview_scheduled"
        | "offer_received"
        | "not_selected"
        | "position_closed";
      offerDetails?: string;
    }) => updateEmployerCandidateStageFn({ data: vars }),
    onSuccess: () => {
      toast.success("Candidate stage updated");
      void refresh();
    },
    onError: () => toast.error("Could not update candidate stage."),
  });

  const renewMutation = useMutation({
    mutationFn: (jobId: string) => renewJobFn({ data: { jobId } }),
    onSuccess: () => {
      toast.success("Vacancy renewed");
      void refresh();
    },
  });

  const activeJob =
    (selectedJobId ? data?.jobs.find((j) => j.id === selectedJobId) : undefined) ?? data?.jobs[0];

  const candidates = (data?.recommendedCandidates ?? []).filter(
    (c) => stageFilter === "all" || c.stageGroup === stageFilter,
  );

  if (isPureSeeker) {
    return (
      <AppShell>
        <PageHeader title="Employer Hub" back />
        <div className="m-4 rounded-xl border border-dashed border-border bg-card p-6 text-center lg:mx-0">
          <Building2 className="mx-auto size-8 text-primary" aria-hidden />
          <h2 className="mt-3 text-lg font-bold">Employer Hub is for Employer accounts</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            You are currently signed in as a Job Seeker. Switch your account role to Employer to
            create a Company Passport and publish vacancies.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Button
              onClick={() => switchRoleMutation.mutate()}
              disabled={switchRoleMutation.isPending}
            >
              {switchRoleMutation.isPending ? "Switching..." : "Switch to Employer Account"}
            </Button>
            <Button asChild variant="outline">
              <Link to="/home">Back to Home</Link>
            </Button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell wide>
      <PageHeader
        title="Employer Recruitment Dashboard"
        back
        actions={<PostJobDialog trigger={<Button size="sm">Post Vacancy</Button>} />}
      />
      <div className="space-y-6 px-4 pt-3 lg:px-0">
        {isPending && (
          <div className="h-32 animate-pulse rounded-xl border border-border bg-muted/40" />
        )}

        {!isPending && data && data.companies.length === 0 && (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <Building2 className="mx-auto size-8 text-primary" aria-hidden />
            <h2 className="mt-3 text-lg font-bold">Create your Company Passport</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Publish your first direct-employer vacancy to unlock Company Passport verification,
              explainable candidate matching, and structured hiring pipelines.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <PostJobDialog trigger={<Button>Post your first vacancy</Button>} />
              <Button asChild variant="outline">
                <Link to="/founding">Founding Employer Programme</Link>
              </Button>
            </div>
          </div>
        )}

        {data && data.companies.length > 0 && (
          <>
            <section className="grid gap-4 md:grid-cols-2">
              {data.companies.map((c) => (
                <article key={c.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-bold">{c.name}</h2>
                      <p className="text-xs text-muted-foreground">
                        {c.industry} · {c.location}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        {c.verified ? (
                          <VerifiedBadge />
                        ) : (
                          <span className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">
                            Status: {c.verificationStatus}
                          </span>
                        )}
                        {c.isFoundingEmployer && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
                            <ShieldCheck className="size-3.5" aria-hidden />
                            Founding Employer
                          </span>
                        )}
                      </div>
                    </div>
                    <Button asChild variant="outline" size="sm">
                      <Link to="/company/$companyId" params={{ companyId: c.id }}>
                        Passport
                      </Link>
                    </Button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setVerifyCompanyId(c.id);
                        setVerifyForm({
                          registrationNumber: c.registrationNumber,
                          verificationDocRef: c.verificationDocRef,
                          culture: c.culture,
                          benefits: c.benefits.join(", "),
                          authorizedRecruiters: c.authorizedRecruiters.join(", "),
                        });
                      }}
                    >
                      <BadgeCheck />{" "}
                      {c.verified
                        ? "Update verification & culture"
                        : "Submit business verification"}
                    </Button>
                    {!c.isFoundingEmployer && (
                      <Button asChild size="sm" variant="ghost">
                        <Link to="/founding">Apply as Founding Employer</Link>
                      </Button>
                    )}
                  </div>
                </article>
              ))}
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold">Your Vacancies ({data.jobs.length})</h2>
                {activeJob && (
                  <span className="text-xs text-muted-foreground">
                    Inspecting matches for: <strong>{activeJob.title}</strong>
                  </span>
                )}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {data.jobs.map((j) => (
                  <div
                    key={j.id}
                    className={cn(
                      "rounded-lg border p-3 text-sm",
                      activeJob?.id === j.id ? "border-primary bg-secondary/40" : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedJobId(j.id)}
                      className="w-full text-left"
                    >
                      <p className="font-semibold">{j.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {j.city} · {j.vacanciesCount} opening{j.vacanciesCount === 1 ? "" : "s"} ·{" "}
                        {j.isExpired ? "Expired" : "Active"}
                      </p>
                    </button>
                    <div className="mt-2 flex gap-2">
                      <Button asChild size="sm" variant="ghost" className="h-7 px-2 text-xs">
                        <Link to="/jobs/$jobId" params={{ jobId: j.id }}>
                          View
                        </Link>
                      </Button>
                      {j.isExpired && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => renewMutation.mutate(j.id)}
                        >
                          <RefreshCw className="size-3" /> Renew
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-bold">
                    <Users className="size-4 text-primary" aria-hidden />
                    Matched Candidate Discovery
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Ranked by job-relevant criteria only. Candidates are never auto-rejected by AI.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["all", "All"],
                      ["requirement_compatible", "Requirement match"],
                      ["salary_compatible", "Salary match"],
                      ["shortlisted", "Shortlisted"],
                      ["potential", "Potential"],
                    ] as const
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setStageFilter(k)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-xs font-medium",
                        stageFilter === k
                          ? "bg-primary text-primary-foreground"
                          : "border border-border text-muted-foreground",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {candidates.map((c) => (
                  <article key={c.userId} className="rounded-xl border border-border p-4 text-sm">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{c.fullName}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.headline || "Professional"} · {c.city || "Kerala"}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {c.qualification || "Qualification n/a"} · {c.experienceYears}y exp ·{" "}
                          {c.verifiedCredentialsCount} verified credential
                          {c.verifiedCredentialsCount === 1 ? "" : "s"}
                        </p>
                      </div>
                      <span className="rounded-md bg-secondary px-2 py-1 text-xs font-bold text-primary">
                        {c.matchScore}% fit
                      </span>
                    </div>
                    <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">
                      {c.reasons.map((r) => (
                        <li key={r.text} className="flex items-center gap-1">
                          <CheckCircle2
                            className={cn(
                              "size-3 shrink-0",
                              r.ok ? "text-primary" : "text-muted-foreground/40",
                            )}
                            aria-hidden
                          />
                          {r.text}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeJob && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setInviteTarget({ userId: c.userId, name: c.fullName });
                            setInviteMsg(
                              `We reviewed your Career ID and would like to invite you to discuss ${activeJob.title} at our team.`,
                            );
                          }}
                        >
                          <Send /> Invite to apply
                        </Button>
                      )}
                      {c.availabilityMode !== "private" && (
                        <Button asChild size="sm" variant="outline">
                          <Link to="/id/$careerId" params={{ careerId: c.careerId }}>
                            Career ID
                          </Link>
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
                {candidates.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No matching candidates in this group yet.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">
                Applicant &amp; Invitation Pipeline ({data.proposals.length})
              </h2>
              <div className="mt-3 space-y-3">
                {data.proposals.map((p) => (
                  <article
                    key={p.id}
                    className="flex flex-col gap-3 rounded-xl border border-border p-4 text-sm md:flex-row md:items-center md:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">
                        {p.candidateName || p.candidateCareerId || "Candidate"} — {p.role}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.salary} · Stage:{" "}
                        {PIPELINE_STAGE_LABEL[p.pipelineStage] ?? p.pipelineStage} · {p.when}
                      </p>
                      <p className="mt-1 text-xs text-foreground/80">{p.message}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`Pipeline stage for ${p.role}`}
                        value={p.pipelineStage}
                        onChange={(e) => {
                          const stage = e.target.value as PipelineStage;
                          if (stage === "submitted") return;
                          stageMutation.mutate({ proposalId: p.id, stage });
                        }}
                        className="h-9 rounded-lg border border-input bg-card px-2 text-xs"
                      >
                        <option value="submitted" disabled>
                          Submitted
                        </option>
                        <option value="viewed">Viewed</option>
                        <option value="under_review">Under review</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="interview_scheduled">Interview scheduled</option>
                        <option value="offer_received">Offer received</option>
                        <option value="not_selected">Not selected</option>
                        <option value="position_closed">Position closed</option>
                      </select>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setInterviewProposalId(p.id)}
                      >
                        <CalendarDays /> Schedule interview
                      </Button>
                    </div>
                  </article>
                ))}
                {data.proposals.length === 0 && (
                  <p className="text-sm text-muted-foreground">No proposals or invitations yet.</p>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      <Dialog open={inviteTarget !== null} onOpenChange={(o) => !o && setInviteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send direct employer invitation</DialogTitle>
            <DialogDescription>
              Invite {inviteTarget?.name} to {activeJob?.title}.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={inviteMsg}
            onChange={(e) => setInviteMsg(e.target.value)}
            maxLength={1000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!activeJob || !inviteTarget) return;
                await sendEmployerInviteFn({
                  data: {
                    jobId: activeJob.id,
                    candidateUserId: inviteTarget.userId,
                    message: inviteMsg.trim(),
                  },
                });
                toast.success("Invitation sent");
                setInviteTarget(null);
                void refresh();
              }}
            >
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={interviewProposalId !== null}
        onOpenChange={(o) => !o && setInterviewProposalId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule interview</DialogTitle>
            <DialogDescription>
              Sends an interactive interview invitation directly to private chat.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium">
                Date
                <input
                  type="date"
                  value={ivForm.date}
                  onChange={(e) => setIvForm((p) => ({ ...p, date: e.target.value }))}
                  className={field}
                />
              </label>
              <label className="text-sm font-medium">
                Time
                <input
                  value={ivForm.time}
                  onChange={(e) => setIvForm((p) => ({ ...p, time: e.target.value }))}
                  className={field}
                />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Mode
              <select
                value={ivForm.mode}
                onChange={(e) =>
                  setIvForm((p) => ({
                    ...p,
                    mode: e.target.value as "Video Call" | "In-Person Office" | "Phone Screen",
                  }))
                }
                className={field}
              >
                <option>Video Call</option>
                <option>In-Person Office</option>
                <option>Phone Screen</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Meeting link or office address
              <input
                value={ivForm.location}
                onChange={(e) => setIvForm((p) => ({ ...p, location: e.target.value }))}
                className={field}
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInterviewProposalId(null)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!interviewProposalId || !ivForm.date) {
                  toast.error("Choose a date first.");
                  return;
                }
                await scheduleInterviewFn({
                  data: { proposalId: interviewProposalId, ...ivForm },
                });
                toast.success("Interview invitation sent");
                setInterviewProposalId(null);
                void refresh();
              }}
            >
              Send Interview Invite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={verifyCompanyId !== null} onOpenChange={(o) => !o && setVerifyCompanyId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Direct Employer Verification &amp; Passport</DialogTitle>
            <DialogDescription>
              Business registration details stay private for manual JOBOKA review only.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Official registration number (CIN / GSTIN / UDYAM)
              <input
                value={verifyForm.registrationNumber}
                onChange={(e) =>
                  setVerifyForm((p) => ({ ...p, registrationNumber: e.target.value }))
                }
                className={field}
              />
            </label>
            <label className="block text-sm font-medium">
              Verification document reference / secure URL
              <input
                value={verifyForm.verificationDocRef}
                onChange={(e) =>
                  setVerifyForm((p) => ({ ...p, verificationDocRef: e.target.value }))
                }
                className={field}
                placeholder="https://... or official registry ID"
              />
            </label>
            <label className="block text-sm font-medium">
              Authorized internal recruiters
              <input
                value={verifyForm.authorizedRecruiters}
                onChange={(e) =>
                  setVerifyForm((p) => ({ ...p, authorizedRecruiters: e.target.value }))
                }
                className={field}
              />
            </label>
            <label className="block text-sm font-medium">
              Workplace culture
              <Textarea
                rows={2}
                value={verifyForm.culture}
                onChange={(e) => setVerifyForm((p) => ({ ...p, culture: e.target.value }))}
                className="mt-1.5"
              />
            </label>
            <label className="block text-sm font-medium">
              Employee benefits (comma separated)
              <input
                value={verifyForm.benefits}
                onChange={(e) => setVerifyForm((p) => ({ ...p, benefits: e.target.value }))}
                className={field}
              />
            </label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setVerifyCompanyId(null)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!verifyCompanyId) return;
                await submitCompanyVerificationFn({
                  data: {
                    companyId: verifyCompanyId,
                    registrationNumber: verifyForm.registrationNumber.trim(),
                    verificationDocRef: verifyForm.verificationDocRef.trim(),
                    culture: verifyForm.culture.trim(),
                    benefits: splitList(verifyForm.benefits),
                    authorizedRecruiters: splitList(verifyForm.authorizedRecruiters),
                  },
                });
                toast.success("Verification submitted for manual review");
                setVerifyCompanyId(null);
                void refresh();
              }}
            >
              Submit for Verification
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
