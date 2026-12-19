import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { ensureAuthenticatedRoute } from "@/lib/career-queries";
import { PIPELINE_STAGE_LABEL, type Proposal } from "@/lib/joboka-types";
import { useAccountRole } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/proposals")({
  validateSearch: z.object({ tab: z.string().optional() }),
  beforeLoad: async ({ context }) => await ensureAuthenticatedRoute(context.queryClient),
  head: () => ({
    meta: [
      { title: "Proposals — Joboka" },
      { name: "description", content: "Your received and sent proposals." },
      { property: "og:title", content: "Proposals — Joboka" },
      { property: "og:description", content: "Received and sent proposals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProposalsPage,
});

const tabs = [
  ["received", "Received"],
  ["sent", "Sent"],
  ["accepted", "Accepted"],
  ["declined", "Declined"],
  ["closed", "Withdrawn"],
] as const;

function filter(list: Proposal[], tab: string) {
  switch (tab) {
    case "sent":
      return list.filter((p) => p.direction === "sent" && p.status === "PENDING");
    case "accepted":
      return list.filter((p) => p.status === "ACCEPTED");
    case "declined":
      return list.filter((p) => p.status === "DECLINED");
    case "closed":
      return list.filter((p) => p.status === "WITHDRAWN" || p.status === "EXPIRED");
    default:
      return list.filter((p) => p.direction === "received" && p.status === "PENDING");
  }
}

function ProposalsPage() {
  const { isPureEmployer } = useAccountRole();
  const { tab = "received" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { getCompany, proposals, setProposalStatus, conversations } = useWorkspace();
  const list = filter(proposals, tab);

  return (
    <AppShell>
      <PageHeader title={isPureEmployer ? "Candidate Proposals" : "Proposals"} back />
      <div className="px-4 lg:px-0">
        {isPureEmployer && (
          <p className="mt-1 text-sm text-muted-foreground">
            Candidate applications and invitations sent from Employer Hub.
          </p>
        )}
        <div role="tablist" className="-mx-4 mt-2 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          {tabs.map(([v, l]) => {
            const n = filter(proposals, v).length;
            return (
              <button
                key={v}
                role="tab"
                type="button"
                aria-selected={tab === v}
                onClick={() =>
                  navigate({ to: ".", search: { tab: v === "received" ? undefined : v } })
                }
                className={cn(
                  "h-10 shrink-0 rounded-lg px-3.5 text-sm font-medium",
                  tab === v
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted",
                )}
              >
                {l}
                {v === "received" && n > 0 ? ` (${n})` : ""}
              </button>
            );
          })}
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {list.map((p) => {
            const c = getCompany(p.companyId);
            const conv = conversations.find((x) => x.companyId === p.companyId);
            return (
              <article key={p.id} className="rounded-xl border border-border bg-card p-4">
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
                  {c && <CompanyLogo variant={c.logo} />}
                  <div className="min-w-0">
                    <h2 className="truncate font-sans text-base font-semibold">{c?.name}</h2>
                    <p className="truncate text-sm text-muted-foreground">{p.role}</p>
                    <p className="mt-1 font-semibold">{p.salary}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{p.when}</span>
                </div>
                <p className="mt-3 text-sm text-foreground/85">{p.message}</p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-secondary px-2 py-0.5 font-medium text-primary">
                    Stage: {PIPELINE_STAGE_LABEL[p.pipelineStage] ?? p.pipelineStage}
                  </span>
                  {p.employerViewedAt && (
                    <span className="text-muted-foreground">Reviewed by employer</span>
                  )}
                </div>
                {p.offerDetails && (
                  <p className="mt-2 rounded-lg border border-primary/20 bg-secondary/40 p-2.5 text-xs font-medium text-primary">
                    Offer details: {p.offerDetails}
                  </p>
                )}
                {p.status === "PENDING" && p.direction === "received" && (
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <Button
                      onClick={() => {
                        void setProposalStatus(p.id, "ACCEPTED").then(() =>
                          toast.success("It's a match", {
                            description: `You can now message ${c?.name ?? "the employer"}.`,
                          }),
                        );
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        void setProposalStatus(p.id, "DECLINED").then(() =>
                          toast("Proposal declined"),
                        );
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                )}
                {p.status === "PENDING" && p.direction === "sent" && (
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-sm text-muted-foreground">Awaiting response</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void setProposalStatus(p.id, "WITHDRAWN").then(() =>
                          toast("Proposal withdrawn"),
                        );
                      }}
                    >
                      Withdraw
                    </Button>
                  </div>
                )}
                {p.status === "ACCEPTED" && (
                  <div className="mt-4 flex gap-3">
                    <Button asChild size="sm">
                      <Link to="/messages" search={{ c: conv?.id }}>
                        Message
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/jobs/$jobId" params={{ jobId: p.jobId }}>
                        View job
                      </Link>
                    </Button>
                  </div>
                )}
                {(p.status === "DECLINED" ||
                  p.status === "WITHDRAWN" ||
                  p.status === "EXPIRED") && (
                  <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {p.status.toLowerCase()}
                  </p>
                )}
              </article>
            );
          })}
        </div>
        {list.length === 0 && (
          <div className="mt-4 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            {isPureEmployer
              ? "No candidate applications or sent invitations in this tab yet."
              : "No proposals here yet."}
          </div>
        )}
      </div>
    </AppShell>
  );
}
