import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BadgeCheck, Clock, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/joboka/AppShell";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { JobCard } from "@/components/joboka/JobCard";
import { ReportDialog } from "@/components/joboka/ReportDialog";
import { BackButton, VerifiedBadge } from "@/components/joboka/ui";
import { useCandidate } from "@/hooks/use-session";
import { companyDetailQuery } from "@/lib/career-queries";
import { computeMatch } from "@/lib/matching";

export const Route = createFileRoute("/company/$companyId")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(companyDetailQuery(params.companyId));
    if (!data) throw notFound();
    return data;
  },
  head: ({ loaderData }) => {
    const name = loaderData?.company.name ?? "Company";
    return {
      meta: [
        { title: `${name} — Company Passport | Joboka` },
        {
          name: "description",
          content: `Company Passport for ${name}: verification status, business details and open vacancies.`,
        },
        { property: "og:title", content: `${name} — Company Passport` },
        {
          property: "og:description",
          content: "Verification status, business details and open vacancies.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <h1 className="text-xl font-bold">Company not found</h1>
        <Link to="/jobs" className="mt-3 inline-block font-semibold text-primary">
          Browse jobs
        </Link>
      </div>
    </div>
  ),
  errorComponent: () => <div className="p-6">Could not load this company.</div>,
  component: CompanyPassport,
});

function CompanyPassport() {
  const { company, jobs } = Route.useLoaderData();
  const candidate = useCandidate();
  const open = jobs.filter((j) => !j.elite && !j.isExpired);
  const pending = "Not yet measured";
  return (
    <AppShell>
      <div className="flex h-14 items-center px-4 lg:px-0">
        <BackButton fallback="/jobs" />
        <p className="ml-1 text-sm font-semibold text-primary">Company Passport</p>
      </div>
      <div className="px-4 pb-10 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-8 lg:px-0">
        <div className="min-w-0">
          <div className="flex gap-4">
            <CompanyLogo variant={company.logo} className="size-16" />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold leading-tight">{company.name}</h1>
              <p className="text-muted-foreground">
                {company.industry} · {company.location}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {company.verified ? (
                  <VerifiedBadge />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden />
                    {company.verificationStatus === "pending"
                      ? "Verification under review"
                      : company.verificationStatus === "restricted"
                        ? "Account restricted"
                        : "Unverified employer"}
                  </span>
                )}
                {company.isFoundingEmployer && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
                    <ShieldCheck className="size-3.5" aria-hidden />
                    Founding Employer
                  </span>
                )}
              </div>
            </div>
          </div>
          <section className="mt-6">
            <h2 className="text-lg font-bold">About</h2>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">
              {company.about || "Direct employer registered on JOBOKA."}
            </p>
            {company.culture && (
              <div className="mt-3 rounded-xl border border-border bg-card p-3.5 text-sm">
                <p className="font-semibold">Workplace culture</p>
                <p className="mt-1 text-muted-foreground">{company.culture}</p>
              </div>
            )}
            {company.benefits.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {company.benefits.map((b) => (
                  <span
                    key={b}
                    className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary"
                  >
                    {b}
                  </span>
                ))}
              </div>
            )}
          </section>
          <section className="mt-6">
            <h2 className="text-lg font-bold">Official business details</h2>
            <dl className="mt-2 divide-y divide-border rounded-xl border border-border bg-card text-sm">
              {[
                ["Industry", company.industry],
                ["Company size", company.size || "Not specified"],
                ["Office location", company.location],
                ["Official website", company.website || "Not specified"],
                ["Business registration", "Held privately by JOBOKA for verification"],
                [
                  "Authorised recruiters",
                  company.authorizedRecruiters.length > 0
                    ? company.authorizedRecruiters.join(", ")
                    : "Internal staff only — no agents",
                ],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] gap-4 p-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="text-right font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="mt-6">
            <h2 className="text-lg font-bold">Active vacancies</h2>
            <div className="mt-2 grid gap-3">
              {open.map((j) => (
                <JobCard key={j.id} job={j} score={computeMatch(candidate, j).score} />
              ))}
              {open.length === 0 && (
                <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
                  No open vacancies right now.
                </p>
              )}
            </div>
          </section>
        </div>
        <aside className="mt-6 space-y-4 lg:mt-0">
          <section className="rounded-xl border border-border bg-card p-4">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <BadgeCheck className="size-5 text-primary" aria-hidden />
              Hiring accountability
            </h2>
            <dl className="mt-3 space-y-2 text-sm">
              {[
                [
                  "Proposal response rate",
                  company.responseRate !== null ? `${company.responseRate}%` : "No proposals yet",
                ],
                [
                  "Average response time",
                  company.avgResponseHours !== null
                    ? `${company.avgResponseHours} hr${company.avgResponseHours === 1 ? "" : "s"}`
                    : "Pending activity",
                ],
                ["Active open vacancies", String(company.activeVacanciesCount)],
              ].map(([k, val]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{val}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              Calculated strictly from real platform proposals and vacancies — never fabricated.
            </p>
          </section>
          <section className="rounded-xl border border-border bg-card p-4 text-sm">
            <h2 className="text-base font-bold">Direct hiring promise</h2>
            <p className="mt-2 text-foreground/85">
              Employers on JOBOKA hire directly. No one may ask you for a placement fee, deposit or
              advance payment. Verification reduces fraud but cannot remove it entirely — report
              anything that looks wrong.
            </p>
            <ReportDialog targetType="company" targetRef={company.id} targetLabel={company.name} />
          </section>
        </aside>
      </div>
    </AppShell>
  );
}
