import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/hooks/use-session";
import {
  adminModerateFeedPostFn,
  adminReviewEliteApplicationFn,
  adminReviewFeedAppealFn,
  adminReviewFoundingApplicationFn,
  adminSetAccountStatusFn,
  adminUpdateFoundingConfigFn,
  adminUpdateJobApprovalFn,
  adminUpdatePlanFn,
  adminUpdateReportStatusFn,
  adminVerifyCompanyFn,
  adminVerifyCredentialFn,
  getAdminCommandDataFn,
} from "@/lib/admin-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [{ title: "Admin Command Centre — Joboka" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminCommandCentre,
});

type TabKey = "analytics" | "verifications" | "trust" | "feed" | "programmes" | "plans" | "audit";

function AdminCommandCentre() {
  const session = useSession();
  const qc = useQueryClient();
  const [tab, setTab] = useState<TabKey>("analytics");
  const [foundingDraft, setFoundingDraft] = useState<{
    isOpen: boolean;
    maxSlots: string;
    durationMonths: string;
    benefitsSummary: string;
  } | null>(null);
  const [planPrices, setPlanPrices] = useState<Record<string, string>>({});

  const { data, isPending, isError } = useQuery({
    queryKey: ["admin-command-data"],
    enabled: Boolean(session?.isAdmin),
    queryFn: () => getAdminCommandDataFn(),
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-command-data"] });

  const act = useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => fn(),
    onSuccess: () => {
      toast.success("Action recorded and logged");
      void refresh();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Action failed."),
  });

  if (session && !session.isAdmin) {
    return (
      <AppShell>
        <PageHeader title="Admin Command Centre" back />
        <div className="m-4 rounded-xl border border-border bg-card p-8 text-center lg:mx-0">
          <ShieldAlert className="mx-auto size-8 text-destructive" aria-hidden />
          <h2 className="mt-3 text-lg font-bold">Administrator access required</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your account does not hold an admin or moderator role in PostgreSQL
            (`joboka.user_roles`).
          </p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell wide>
      <PageHeader title="Admin Command Centre" back />
      <div className="space-y-5 px-4 pt-3 lg:px-0">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {(
            [
              ["analytics", "Analytics & Users"],
              ["verifications", "Verifications"],
              ["trust", "Jobs & Reports"],
              ["feed", "Feed & Appeals"],
              ["programmes", "Elite & Founding"],
              ["plans", "Plans & Config"],
              ["audit", "Audit Logs"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={cn(
                "h-9 shrink-0 rounded-lg px-3 text-xs font-medium",
                tab === k ? "bg-primary text-primary-foreground" : "border border-border bg-card",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {isPending && (
          <div className="h-32 animate-pulse rounded-xl border border-border bg-muted/40" />
        )}
        {isError && (
          <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            Could not load admin telemetry. Confirm your user has `admin` role in
            `joboka.user_roles`.
          </p>
        )}

        {data && tab === "analytics" && (
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Total Career IDs", data.analytics.totalUsers],
                [
                  "Verified / Total Companies",
                  `${data.analytics.verifiedCompanies} / ${data.analytics.totalCompanies}`,
                ],
                ["Active Vacancies", data.analytics.activeJobs],
                [
                  "Proposals / Accepted",
                  `${data.analytics.totalProposals} / ${data.analytics.acceptedProposals}`,
                ],
                ["Interviews Scheduled", data.analytics.interviewsScheduled],
                ["Interview Conversion", `${data.analytics.interviewConversionPct}%`],
                ["Offers Issued", data.analytics.offersIssued],
                ["Open Fraud Reports", data.reports.filter((r) => r.status === "open").length],
              ].map(([k, v]) => (
                <div key={String(k)} className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs text-muted-foreground">{k}</p>
                  <p className="mt-1 text-2xl font-bold">{v}</p>
                </div>
              ))}
            </div>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">User Accounts ({data.profiles.length})</h2>
              <div className="mt-3 divide-y divide-border text-sm">
                {data.profiles.map((p) => (
                  <div
                    key={p.user_id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div>
                      <p className="font-semibold">
                        {p.full_name || "Unnamed"} ({p.career_id})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.account_type} · {p.city || "No city"} · Status: {p.account_status}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={p.account_status === "restricted" ? "default" : "outline"}
                      onClick={() =>
                        act.mutate(() =>
                          adminSetAccountStatusFn({
                            data: {
                              targetUserId: p.user_id,
                              accountStatus:
                                p.account_status === "restricted" ? "active" : "restricted",
                            },
                          }),
                        )
                      }
                    >
                      {p.account_status === "restricted" ? "Restore" : "Restrict"}
                    </Button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === "verifications" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Employer Verification Queue</h2>
              <div className="mt-3 space-y-3 text-sm">
                {data.companies.map((c) => (
                  <div key={c.id} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold">
                          {c.name} ({c.verification_status})
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Reg: {c.registration_number || "None"} · Doc:{" "}
                          {c.verification_doc_ref || "None"}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            act.mutate(() =>
                              adminVerifyCompanyFn({
                                data: {
                                  companyId: c.id,
                                  status: "verified",
                                  notes: "Verified by admin",
                                },
                              }),
                            )
                          }
                        >
                          <ShieldCheck /> Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            act.mutate(() =>
                              adminVerifyCompanyFn({
                                data: {
                                  companyId: c.id,
                                  status: "restricted",
                                  notes: "Restricted pending compliance",
                                },
                              }),
                            )
                          }
                        >
                          Restrict
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Credential Verification Queue</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.pendingEntries.map((e) => (
                  <div
                    key={e.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-semibold">
                        {e.title} ({e.category}) — {e.verification_status}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {e.full_name || e.career_id} · {e.organization} {e.period}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          act.mutate(() =>
                            adminVerifyCredentialFn({
                              data: { entryId: e.id, status: "verified" },
                            }),
                          )
                        }
                      >
                        Verify
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminVerifyCredentialFn({
                              data: { entryId: e.id, status: "rejected" },
                            }),
                          )
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === "trust" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Fraud &amp; Zero-Agent Reports</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.reports.map((r) => (
                  <div key={r.id} className="rounded-lg border border-border p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">
                        [{r.status}] {r.target_type}: {r.target_label || r.target_ref} — {r.reason}
                      </p>
                      <div className="flex gap-1.5">
                        {(["investigating", "resolved", "dismissed"] as const).map((st) => (
                          <Button
                            key={st}
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              act.mutate(() =>
                                adminUpdateReportStatusFn({ data: { reportId: r.id, status: st } }),
                              )
                            }
                          >
                            {st}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{r.details}</p>
                  </div>
                ))}
                {data.reports.length === 0 && (
                  <p className="text-sm text-muted-foreground">No fraud reports filed.</p>
                )}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Vacancy Approvals &amp; Restrictions</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.jobs.map((j) => (
                  <div
                    key={j.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-semibold">{j.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {j.city} · Status: {j.approval_status} · Active:{" "}
                        {j.is_active ? "Yes" : "No"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminUpdateJobApprovalFn({
                              data: { jobId: j.id, approvalStatus: "approved" },
                            }),
                          )
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminUpdateJobApprovalFn({
                              data: { jobId: j.id, approvalStatus: "flagged" },
                            }),
                          )
                        }
                      >
                        Flag / Hide
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === "feed" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Feed Appeals ({data.feedAppeals.length})</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.feedAppeals.map((a) => (
                  <div key={a.id} className="rounded-lg border border-border p-3">
                    <p className="font-semibold">Appeal ({a.status})</p>
                    <p className="text-xs text-muted-foreground">{a.reason}</p>
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewFeedAppealFn({
                              data: {
                                appealId: a.id,
                                decision: "approved",
                                notes: "Restored on review",
                              },
                            }),
                          )
                        }
                      >
                        Approve &amp; Restore
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewFeedAppealFn({
                              data: {
                                appealId: a.id,
                                decision: "rejected",
                                notes: "Outside professional scope",
                              },
                            }),
                          )
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Recent Feed Posts</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.feedPosts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                  >
                    <div>
                      <p className="font-semibold">
                        {p.title} ({p.moderation_status})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {p.author_name} · {p.category}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminModerateFeedPostFn({
                              data: { postId: p.id, status: "approved", reason: "" },
                            }),
                          )
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminModerateFeedPostFn({
                              data: {
                                postId: p.id,
                                status: "restricted",
                                reason: "Removed by moderator for off-topic content.",
                              },
                            }),
                          )
                        }
                      >
                        Restrict
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === "programmes" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">JOBOKA Elite Applications</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.eliteApps.map((e) => (
                  <div key={e.id} className="rounded-lg border border-border p-3">
                    <p className="font-semibold">
                      {e.full_name || e.career_id} · Eligibility checks: {e.eligibility_score}/3 ·{" "}
                      {e.status}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{e.leadership_summary}</p>
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewEliteApplicationFn({
                              data: {
                                id: e.id,
                                status: "approved",
                                notes: "Verified executive profile",
                              },
                            }),
                          )
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewEliteApplicationFn({
                              data: {
                                id: e.id,
                                status: "rejected",
                                notes: "Add verified credentials first",
                              },
                            }),
                          )
                        }
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="text-base font-bold">Founding Employer Applications</h2>
              <div className="mt-3 space-y-2 text-sm">
                {data.foundingApps.map((f) => (
                  <div key={f.id} className="rounded-lg border border-border p-3">
                    <p className="font-semibold">
                      {f.company_name} ({f.status}) — Reg: {f.business_registration}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{f.hiring_plan}</p>
                    <div className="mt-2 flex gap-2">
                      <Button
                        size="sm"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewFoundingApplicationFn({
                              data: {
                                id: f.id,
                                status: "approved",
                                benefitsGranted:
                                  "Founding Employer badge + 12 months introductory tools",
                                notes: "Approved",
                              },
                            }),
                          )
                        }
                      >
                        Approve Founding Partner
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          act.mutate(() =>
                            adminReviewFoundingApplicationFn({
                              data: {
                                id: f.id,
                                status: "rejected",
                                benefitsGranted: "",
                                notes: "Pending verification",
                              },
                            }),
                          )
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {data && tab === "plans" && (
          <div className="space-y-6">
            {data.foundingConfig && (
              <section className="rounded-xl border border-border bg-card p-4 text-sm">
                <h2 className="text-base font-bold">Founding Programme Controls</h2>
                {(() => {
                  const cfg = foundingDraft ?? {
                    isOpen: data.foundingConfig.is_open,
                    maxSlots: String(data.foundingConfig.max_slots),
                    durationMonths: String(data.foundingConfig.duration_months),
                    benefitsSummary: data.foundingConfig.benefits_summary,
                  };
                  return (
                    <div className="mt-3 space-y-3">
                      <label className="flex items-center gap-3">
                        <Switch
                          checked={cfg.isOpen}
                          onCheckedChange={(isOpen) => setFoundingDraft({ ...cfg, isOpen })}
                        />
                        Accept Founding Employer applications
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block font-medium">
                          Max slots
                          <input
                            type="number"
                            value={cfg.maxSlots}
                            onChange={(e) => setFoundingDraft({ ...cfg, maxSlots: e.target.value })}
                            className="mt-1 h-10 w-full rounded-lg border border-input px-3"
                          />
                        </label>
                        <label className="block font-medium">
                          Duration (months)
                          <input
                            type="number"
                            value={cfg.durationMonths}
                            onChange={(e) =>
                              setFoundingDraft({ ...cfg, durationMonths: e.target.value })
                            }
                            className="mt-1 h-10 w-full rounded-lg border border-input px-3"
                          />
                        </label>
                      </div>
                      <Textarea
                        rows={2}
                        value={cfg.benefitsSummary}
                        onChange={(e) =>
                          setFoundingDraft({ ...cfg, benefitsSummary: e.target.value })
                        }
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          act.mutate(() =>
                            adminUpdateFoundingConfigFn({
                              data: {
                                isOpen: cfg.isOpen,
                                maxSlots: Number(cfg.maxSlots) || 50,
                                durationMonths: Number(cfg.durationMonths) || 12,
                                benefitsSummary: cfg.benefitsSummary,
                              },
                            }),
                          )
                        }
                      >
                        Save Programme Config
                      </Button>
                    </div>
                  );
                })()}
              </section>
            )}

            <section className="rounded-xl border border-border bg-card p-4 text-sm">
              <h2 className="text-base font-bold">Subscription Pricing Plans</h2>
              <p className="text-xs text-muted-foreground">
                Live payment processing remains disabled until payment gateway keys are configured.
              </p>
              <div className="mt-3 space-y-2">
                {data.plans.map((p) => {
                  const priceStr = planPrices[p.id] ?? String(p.price);
                  return (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3"
                    >
                      <div>
                        <p className="font-semibold">
                          {p.name} ({p.audience})
                        </p>
                        <p className="text-xs text-muted-foreground">{p.features.join(" · ")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          aria-label={`Price for ${p.name}`}
                          value={priceStr}
                          onChange={(e) =>
                            setPlanPrices((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="h-9 w-24 rounded-lg border border-input px-2 text-sm"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            act.mutate(() =>
                              adminUpdatePlanFn({
                                data: {
                                  id: p.id,
                                  name: p.name,
                                  price: Number(priceStr) || 0,
                                  features: p.features,
                                  active: p.active,
                                },
                              }),
                            )
                          }
                        >
                          Save ₹
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {data && tab === "audit" && (
          <section className="rounded-xl border border-border bg-card p-4 text-sm">
            <h2 className="text-base font-bold">Security &amp; Admin Audit Logs</h2>
            <div className="mt-3 divide-y divide-border">
              {data.auditLogs.map((l) => (
                <div key={l.id} className="flex flex-wrap justify-between gap-2 py-2 text-xs">
                  <span>
                    <strong>{l.action}</strong> on {l.target_type} ({l.target_id})
                    {l.details ? ` — ${l.details}` : ""}
                  </span>
                  <span className="text-muted-foreground">
                    Admin {l.admin_user_id.slice(0, 10)}… ·{" "}
                    {new Date(l.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
              {data.auditLogs.length === 0 && (
                <p className="py-4 text-muted-foreground">No administrative actions logged yet.</p>
              )}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
