import { Link } from "@tanstack/react-router";
import { Bookmark, MapPin, BadgeCheck } from "lucide-react";
import { formatINR, type Job } from "@/lib/joboka-types";
import { useAccountRole } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { CompanyLogo } from "./CompanyLogo";
import { cn } from "@/lib/utils";

export function JobCard({ job, score, active }: { job: Job; score?: number; active?: boolean }) {
  const { getCompany, saved, toggleSaved } = useWorkspace();
  const { isSeeker } = useAccountRole();
  const company = getCompany(job.companyId);
  const isSaved = saved.has(job.id);
  return (
    <article
      className={cn(
        "relative rounded-xl border bg-card p-4 transition-colors hover:border-primary/40",
        active ? "border-primary ring-1 ring-primary" : "border-border",
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
        {company && <CompanyLogo variant={company.logo} />}
        <div className="min-w-0">
          <h3 className="truncate font-sans text-base font-semibold text-foreground">
            <Link
              to="/jobs/$jobId"
              params={{ jobId: job.id }}
              className="after:absolute after:inset-0"
            >
              {job.title}
            </Link>
          </h3>
          <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
            {company?.name}
            {company?.verified && (
              <BadgeCheck
                className="size-3.5 shrink-0 text-primary"
                aria-label="Verified company"
              />
            )}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden /> {job.location}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-foreground">
              {formatINR(job.salaryMin)} – {job.salaryMax.toLocaleString("en-IN")}
            </span>
            <span className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-primary">
              {job.type}
            </span>
            {isSeeker && typeof score === "number" && score > 0 && (
              <span className="text-xs font-medium text-muted-foreground">{score}% match</span>
            )}
          </div>
        </div>
        {isSeeker && (
          <button
            type="button"
            onClick={() => void toggleSaved(job.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
            className="relative z-10 -mr-2 -mt-2 grid size-11 place-items-center rounded-lg text-foreground hover:bg-muted"
          >
            <Bookmark className={cn("size-5", isSaved && "fill-primary text-primary")} />
          </button>
        )}
      </div>
    </article>
  );
}
