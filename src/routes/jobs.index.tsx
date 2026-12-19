import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";
import { Bookmark, ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/joboka/AppShell";
import { JobCard } from "@/components/joboka/JobCard";
import { PageHeader } from "@/components/joboka/ui";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { PostJobDialog } from "@/components/joboka/PostJobDialog";
import { useAccountRole, useCandidate } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { computeMatch } from "@/lib/matching";
import { cn } from "@/lib/utils";

const schema = z.object({
  tab: z.string().optional(),
  q: z.string().optional(),
  location: z.string().optional(),
  type: z.string().optional(),
  salary: z.string().optional(),
  mode: z.string().optional(),
  exp: z.string().optional(),
  sort: z.string().optional(),
  page: z.number().default(1).catch(1),
});

export const Route = createFileRoute("/jobs/")({
  validateSearch: schema,
  head: () => ({
    meta: [
      { title: "Jobs in Kerala — Joboka" },
      {
        name: "description",
        content:
          "Browse verified jobs in Kochi, Kozhikode, Malappuram, Trivandrum and across Kerala.",
      },
      { property: "og:title", content: "Jobs in Kerala — Joboka" },
      {
        property: "og:description",
        content: "Verified vacancies with transparent compatibility scores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: JobsPage,
});

const PAGE = 6;
const cities = ["Kozhikode", "Kochi", "Trivandrum", "Malappuram"];
const types = ["Full-time", "Part-time", "Contract", "Internship"];
const modes = ["On-site", "Hybrid", "Remote"];
const salaries = [
  ["20000", "₹20k+"],
  ["30000", "₹30k+"],
  ["50000", "₹50k+"],
] as const;
const exps = [
  ["0", "Fresher"],
  ["2", "2+ years"],
  ["5", "5+ years"],
] as const;

function Chip({
  label,
  value,
  options,
  onPick,
}: {
  label: string;
  value: string | undefined;
  options: ReadonlyArray<readonly [string, string]>;
  onPick: (v: string | undefined) => void;
}) {
  return (
    <label
      className={cn(
        "relative inline-flex h-10 shrink-0 items-center gap-1 rounded-lg border px-3 text-sm",
        value ? "border-primary bg-secondary text-primary" : "border-border bg-card",
      )}
    >
      <span className="pointer-events-none">
        {value ? options.find((o) => o[0] === value)?.[1] : label}
      </span>
      <ChevronDown className="pointer-events-none size-4" aria-hidden />
      <select
        aria-label={label}
        value={value ?? ""}
        onChange={(e) => onPick(e.target.value || undefined)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        <option value="">Any {label.toLowerCase()}</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

function JobsPage() {
  const candidate = useCandidate();
  const { isSeeker, isEmployer } = useAccountRole();
  const { jobs } = useWorkspace();
  const s = Route.useSearch();
  const navigate = Route.useNavigate();
  const set = (patch: Partial<z.infer<typeof schema>>) =>
    navigate({ to: ".", search: (prev) => ({ ...prev, ...patch, page: 1 }) });
  const tab = !isSeeker && s.tab === "recommended" ? "all" : (s.tab ?? "all");

  const results = useMemo(() => {
    const q = (s.q ?? "").toLowerCase();
    const loc = (s.location ?? "").toLowerCase();
    let list = jobs
      .filter((j) => (tab === "elite" ? j.elite : !j.elite))
      .filter(
        (j) =>
          !q || [j.title, j.industry, ...j.requiredSkills].some((x) => x.toLowerCase().includes(q)),
      )
      .filter((j) => !loc || j.location.toLowerCase().includes(loc))
      .filter((j) => !s.type || j.type === s.type)
      .filter((j) => !s.mode || j.workMode === s.mode)
      .filter((j) => !s.salary || j.salaryMax >= Number(s.salary))
      .filter(
        (j) =>
          !s.exp || j.experienceMin >= Number(s.exp) || (s.exp === "0" && j.experienceMin === 0),
      )
      .map((j) => ({ j, score: computeMatch(candidate, j).score }));
    if (tab === "recommended") list = list.filter((x) => x.score >= 60);
    if (s.sort === "salary") list.sort((a, b) => b.j.salaryMax - a.j.salaryMax);
    else if (s.sort === "match" || tab === "recommended") list.sort((a, b) => b.score - a.score);
    else list.sort((a, b) => a.j.postedDaysAgo - b.j.postedDaysAgo);
    return list;
  }, [candidate, jobs, s, tab]);

  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const page = Math.min(Math.max(1, s.page), pages);
  const shown = results.slice((page - 1) * PAGE, page * PAGE);
  const active = [s.type, s.mode, s.salary, s.exp, s.location].filter(Boolean).length;

  const filters = (
    <div className="space-y-5">
      {[
        ["Location", "location", cities.map((c) => [c, c] as const)],
        ["Employment type", "type", types.map((t) => [t, t] as const)],
        ["Work mode", "mode", modes.map((t) => [t, t] as const)],
        ["Salary", "salary", salaries],
        ["Experience", "exp", exps],
      ].map(([label, key, opts]) => (
        <fieldset key={key as string}>
          <legend className="text-sm font-semibold">{label as string}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(opts as ReadonlyArray<readonly [string, string]>).map(([v, l]) => {
              const on = s[key as "type"] === v;
              return (
                <button
                  key={v}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set({ [key as string]: on ? undefined : v })}
                  className={cn(
                    "h-10 rounded-lg border px-3 text-sm",
                    on ? "border-primary bg-secondary text-primary" : "border-border",
                  )}
                >
                  {l}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <Button
        variant="outline"
        className="w-full"
        onClick={() => navigate({ to: ".", search: { tab: s.tab, page: 1 } })}
      >
        Clear filters
      </Button>
    </div>
  );

  return (
    <AppShell wide>
      <PageHeader
        title="Jobs"
        back
        actions={
          <div className="flex items-center gap-1">
            {isEmployer && <PostJobDialog trigger={<Button size="sm">Post job</Button>} />}
            {isSeeker && (
              <Link
                to="/saved"
                aria-label="Saved jobs"
                className="grid size-11 place-items-center rounded-lg hover:bg-muted"
              >
                <Bookmark className="size-5" />
              </Link>
            )}
          </div>
        }
      />
      <div className="px-4 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:px-0">
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-xl border border-border bg-card p-4">
            <h2 className="mb-4 text-base font-bold">Filters</h2>
            {filters}
          </div>
        </aside>
        <div className="min-w-0">
          <div
            role="tablist"
            aria-label="Job lists"
            className={cn(
              "mt-3 grid gap-1 lg:mt-0 lg:max-w-md",
              isSeeker ? "grid-cols-3" : "grid-cols-2",
            )}
          >
            {(
              [
                ["all", "All Jobs"],
                ...(isSeeker ? ([["recommended", "Recommended"]] as const) : []),
                ["elite", "Elite"],
              ] as const
            ).map(([v, l]) => (
              <button
                key={v}
                role="tab"
                aria-selected={tab === v}
                type="button"
                onClick={() => set({ tab: v === "all" ? undefined : v })}
                className={cn(
                  "h-10 rounded-lg text-sm font-medium",
                  tab === v ? "bg-secondary text-primary" : "text-muted-foreground hover:bg-muted",
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <label className="mt-3 flex h-11 items-center gap-2 rounded-[9px] border border-input bg-card px-3">
            <Search className="size-4 text-muted-foreground" aria-hidden />
            <span className="sr-only">Search jobs</span>
            <input
              defaultValue={s.q ?? ""}
              onKeyDown={(e) => {
                if (e.key === "Enter") set({ q: e.currentTarget.value || undefined });
              }}
              onBlur={(e) => set({ q: e.currentTarget.value || undefined })}
              placeholder="Search jobs, skills…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-hidden"
            />
          </label>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:hidden">
            <Chip
              label="Location"
              value={s.location}
              options={cities.map((c) => [c, c] as const)}
              onPick={(v) => set({ location: v })}
            />
            <Chip
              label="Type"
              value={s.type}
              options={types.map((t) => [t, t] as const)}
              onPick={(v) => set({ type: v })}
            />
            <Chip
              label="Salary"
              value={s.salary}
              options={salaries}
              onPick={(v) => set({ salary: v })}
            />
            <Sheet>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="More filters"
                  className="relative grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-card"
                >
                  <SlidersHorizontal className="size-4" />
                  {active > 0 && (
                    <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-primary text-[10px] text-primary-foreground">
                      {active}
                    </span>
                  )}
                </button>
              </SheetTrigger>
              <SheetContent
                side="bottom"
                className="max-h-[85dvh] overflow-y-auto rounded-t-2xl pb-[max(24px,env(safe-area-inset-bottom))]"
              >
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4">{filters}</div>
              </SheetContent>
            </Sheet>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{results.length} jobs found</span>
            <label className="flex items-center gap-1 font-medium">
              <span className="text-muted-foreground">Sort:</span>
              <select
                value={s.sort ?? "recent"}
                onChange={(e) =>
                  set({ sort: e.target.value === "recent" ? undefined : e.target.value })
                }
                className="h-10 bg-transparent font-medium outline-hidden"
              >
                <option value="recent">Recent</option>
                {isSeeker && <option value="match">Best match</option>}
                <option value="salary">Highest salary</option>
              </select>
            </label>
          </div>
          <div className="mt-2 grid gap-3 xl:grid-cols-2">
            {shown.map(({ j, score }) => (
              <JobCard key={j.id} job={j} {...(isSeeker ? { score } : {})} />
            ))}
          </div>
          {results.length === 0 && (
            <div className="mt-6 rounded-xl border border-dashed border-border p-8 text-center">
              <p className="font-semibold">
                {jobs.length === 0 ? "No vacancies posted yet" : "No jobs match these filters"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {jobs.length === 0
                  ? "Employers can publish verified vacancies directly to the live marketplace."
                  : "Try clearing one or more filters."}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {jobs.length === 0 ? (
                  isEmployer ? (
                    <PostJobDialog trigger={<Button size="sm">Post a job</Button>} />
                  ) : (
                    <Button asChild size="sm" variant="outline">
                      <Link to="/home">Back to dashboard</Link>
                    </Button>
                  )
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => navigate({ to: ".", search: { page: 1 } })}
                  >
                    Clear all
                  </Button>
                )}
              </div>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-5 flex items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === page ? "page" : undefined}
                  onClick={() => navigate({ to: ".", search: (prev) => ({ ...prev, page: n }) })}
                  className={cn(
                    "size-10 rounded-lg text-sm font-medium",
                    n === page ? "bg-primary text-primary-foreground" : "border border-border",
                  )}
                >
                  {n}
                </button>
              ))}
            </nav>
          )}
        </div>
      </div>
    </AppShell>
  );
}
