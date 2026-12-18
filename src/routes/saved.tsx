import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/joboka/AppShell";
import { JobCard } from "@/components/joboka/JobCard";
import { PageHeader } from "@/components/joboka/ui";
import { requireClerkAuthFn } from "@/lib/career-fns";
import { useWorkspace } from "@/hooks/use-workspace";

export const Route = createFileRoute("/saved")({
  beforeLoad: async () => await requireClerkAuthFn(),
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
  const { jobs, saved } = useWorkspace();
  const list = jobs.filter((j) => saved.has(j.id));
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
