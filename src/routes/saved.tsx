import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/joboka/AppShell";
import { JobCard } from "@/components/joboka/JobCard";
import { PageHeader } from "@/components/joboka/ui";
import { ensureAuthenticatedRoute } from "@/lib/career-queries";
import { useAccountRole } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";

export const Route = createFileRoute("/saved")({
  beforeLoad: async ({ context }) => await ensureAuthenticatedRoute(context.queryClient),
  head: () => ({
    meta: [
      { title: "Saved jobs — Joboka" },
      { name: "description", content: "Jobs you saved on Joboka." },
      { property: "og:title", content: "Saved jobs — Joboka" },
      { property: "og:description", content: "Jobs you saved." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SavedJobs,
});

function SavedJobs() {
  const { isPureEmployer } = useAccountRole();
  const { jobs, saved } = useWorkspace();
  const list = jobs.filter((j) => saved.has(j.id));

  if (isPureEmployer) {
    return (
      <AppShell>
        <PageHeader title="Saved" back />
        <div className="m-4 rounded-xl border border-dashed border-border bg-card p-8 text-center lg:mx-0">
          <p className="font-semibold">Saved jobs are available for Job Seeker profiles</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Switch to Employer Hub to manage your vacancies and shortlisted candidates.
          </p>
          <Link to="/employer" className="mt-3 inline-block text-sm font-semibold text-primary">
            Go to Employer Hub
          </Link>
        </div>
      </AppShell>
    );
  }
  return (
    <AppShell>
      <PageHeader title="Saved" back />
      <div className="grid gap-3 px-4 pt-3 lg:grid-cols-2 lg:px-0">
        {list.map((j) => (
          <JobCard key={j.id} job={j} />
        ))}
      </div>
      {list.length === 0 && (
        <div className="m-4 rounded-xl border border-dashed border-border p-8 text-center lg:mx-0">
          <p className="font-semibold">Nothing saved yet</p>
          <Link to="/jobs" className="mt-2 inline-block text-sm font-semibold text-primary">
            Browse jobs
          </Link>
        </div>
      )}
    </AppShell>
  );
}
