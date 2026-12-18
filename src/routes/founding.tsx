import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/hooks/use-session";
import { applyFoundingEmployerFn, getFoundingProgrammeFn } from "@/lib/ecosystem-fns";

export const Route = createFileRoute("/founding")({
  head: () => ({
    meta: [
      { title: "Founding Employer Programme — Joboka" },
      {
        name: "description",
        content:
          "Join JOBOKA's Founding Employer Programme for verified direct hiring without agent commissions.",
      },
    ],
  }),
  component: FoundingEmployerPage,
});

const field = "mt-1.5 h-10 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

function FoundingEmployerPage() {
  const session = useSession();
  const qc = useQueryClient();
  const [companyId, setCompanyId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [businessRegistration, setBusinessRegistration] = useState("");
  const [contactRole, setContactRole] = useState("");
  const [hiringPlan, setHiringPlan] = useState("");
  const [feedback, setFeedback] = useState("");

  const { data } = useQuery({
    queryKey: ["founding-programme", session?.userId],
    queryFn: () => getFoundingProgrammeFn(),
  });

  const applyMutation = useMutation({
    mutationFn: () =>
      applyFoundingEmployerFn({
        data: {
          ...(companyId ? { companyId } : {}),
          companyName: companyName.trim(),
          businessRegistration: businessRegistration.trim(),
          contactRole: contactRole.trim(),
          hiringPlan: hiringPlan.trim(),
          feedback: feedback.trim(),
        },
      }),
    onSuccess: () => {
      toast.success("Founding Employer application submitted", {
        description: "Badge and benefits activate only after manual verification & approval.",
      });
      setCompanyName("");
      setBusinessRegistration("");
      setContactRole("");
      setHiringPlan("");
      setFeedback("");
      void qc.invalidateQueries({ queryKey: ["founding-programme"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not submit application."),
  });

  const config = data?.config;

  return (
    <div>
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-4 py-12 md:px-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
          <ShieldCheck className="size-4" aria-hidden />
          Founding Employer Programme
        </div>
        <h1 className="mt-4 text-3xl font-bold md:text-4xl">
          Direct hiring partners for Kerala&apos;s verified career network.
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          {config?.benefits_summary ??
            "Zero-commission direct hiring, Founding Employer badge, priority verification review, and early recruitment analytics."}
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Programme status</p>
            <p className="mt-1 text-lg font-bold">
              {(config?.is_open ?? true) ? "Open for applications" : "Currently closed"}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Founding partners approved</p>
            <p className="mt-1 text-lg font-bold">
              {data?.approvedCount ?? 0} / {config?.max_slots ?? 50}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">Introductory duration</p>
            <p className="mt-1 text-lg font-bold">{config?.duration_months ?? 12} months</p>
          </div>
        </div>

        <section className="mt-8 rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <BadgeCheck className="size-5 text-primary" aria-hidden />
            Apply for Founding Employer verification
          </h2>
          {!session ? (
            <div className="mt-4 text-sm">
              <p className="text-muted-foreground">
                Sign in with your employer account to submit official business verification details.
              </p>
              <Button asChild className="mt-4">
                <Link to="/login">Sign in to apply</Link>
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                applyMutation.mutate();
              }}
              className="mt-4 space-y-3"
            >
              {data && data.myCompanies.length > 0 && (
                <label className="block text-sm font-medium">
                  Existing Company Passport (optional)
                  <select
                    value={companyId}
                    onChange={(e) => {
                      const picked = data.myCompanies.find((c) => c.id === e.target.value);
                      setCompanyId(e.target.value);
                      if (picked) setCompanyName(picked.name);
                    }}
                    className={field}
                  >
                    <option value="">New or unlisted company</option>
                    {data.myCompanies.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium">
                  Registered company name
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className={field}
                  />
                </label>
                <label className="block text-sm font-medium">
                  CIN / GSTIN / UDYAM (kept private)
                  <input
                    required
                    value={businessRegistration}
                    onChange={(e) => setBusinessRegistration(e.target.value)}
                    className={field}
                  />
                </label>
              </div>
              <label className="block text-sm font-medium">
                Your title &amp; authorization role
                <input
                  required
                  value={contactRole}
                  onChange={(e) => setContactRole(e.target.value)}
                  className={field}
                  placeholder="Founder, Head of People, Internal HR Lead"
                />
              </label>
              <label className="block text-sm font-medium">
                Upcoming hiring plans (real roles only)
                <Textarea
                  required
                  rows={3}
                  value={hiringPlan}
                  onChange={(e) => setHiringPlan(e.target.value)}
                  className="mt-1.5"
                />
              </label>
              <label className="block text-sm font-medium">
                Early product feedback (optional)
                <Textarea
                  rows={2}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  className="mt-1.5"
                />
              </label>
              <Button
                type="submit"
                disabled={applyMutation.isPending || !(config?.is_open ?? true)}
              >
                {applyMutation.isPending ? "Submitting…" : "Submit Founding Application"}
              </Button>
            </form>
          )}

          {data && data.myApplications.length > 0 && (
            <div className="mt-6 border-t border-border pt-4">
              <h3 className="text-sm font-bold">Your Founding Applications</h3>
              <ul className="mt-2 space-y-2 text-sm">
                {data.myApplications.map((a) => (
                  <li key={a.id} className="rounded-lg border border-border p-3">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold">{a.company_name}</span>
                      <span className="text-xs font-semibold uppercase text-primary">
                        {a.status}
                      </span>
                    </div>
                    {a.benefits_granted && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Benefits: {a.benefits_granted}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
