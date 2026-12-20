import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { AppShell } from "@/components/joboka/AppShell";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { useAccountRole, useSession } from "@/hooks/use-session";
import { listPublicPlansFn } from "@/lib/ecosystem-fns";
import { plans as defaultPlans } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Plans — Joboka" },
      {
        name: "description",
        content: "Joboka plans for professionals and employers. Job seekers start free.",
      },
      { property: "og:title", content: "Plans — Joboka" },
      { property: "og:description", content: "Plans for professionals and employers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pricing,
});

function Pricing() {
  const session = useSession();
  const { isPureEmployer } = useAccountRole();
  const [aud, setAud] = useState<"candidate" | "employer">(
    isPureEmployer ? "employer" : "candidate",
  );
  const { data: livePlans } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => listPublicPlansFn(),
    initialData: defaultPlans.map((p) => ({ ...p, elite: Boolean(p.elite), active: true })),
  });
  const list = livePlans.filter((p) => p.audience === aud);

  const body = (
    <section className={cn("mx-auto max-w-6xl py-6", !session && "px-4 py-12 md:px-6")}>
      {!session && <h1 className="text-3xl font-bold md:text-4xl">Simple plans</h1>}
      <p className={cn("max-w-xl text-muted-foreground", !session && "mt-2")}>
        Receiving proposals, accepting matches and messaging matched employers is always free. Paid
        plans never raise your compatibility score.
      </p>
      <div role="tablist" className="mt-6 inline-flex rounded-lg border border-border bg-card p-1">
        {(["candidate", "employer"] as const).map((a) => (
          <button
            key={a}
            role="tab"
            type="button"
            aria-selected={aud === a}
            onClick={() => setAud(a)}
            className={cn(
              "h-10 rounded-md px-4 text-sm font-medium",
              aud === a ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {a === "candidate" ? "Professionals" : "Employers"}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {list.map((p, i) => (
          <article
            key={p.id}
            className={cn(
              "flex flex-col rounded-xl border p-6",
              p.elite
                ? "border-elite bg-elite text-elite-foreground"
                : i === 1
                  ? "border-primary bg-card ring-1 ring-primary"
                  : "border-border bg-card",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-sans text-lg font-semibold">{p.name}</h2>
              {p.price > 0 && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                    p.elite ? "bg-gold/20 text-gold" : "bg-secondary text-primary",
                  )}
                >
                  Free during launch
                </span>
              )}
            </div>
            <p className="mt-3">
              <span className="font-display text-3xl font-bold">
                {p.price === 0 ? "Free" : `₹${p.price.toLocaleString("en-IN")}`}
              </span>
              {p.price > 0 && (
                <span
                  className={cn(
                    "text-sm",
                    p.elite ? "text-elite-foreground/70" : "text-muted-foreground",
                  )}
                >
                  {" "}
                  / month
                </span>
              )}
            </p>
            <ul className="mt-5 flex-1 space-y-2 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <Check
                    className={cn("mt-0.5 size-4 shrink-0", p.elite ? "text-gold" : "text-primary")}
                    aria-hidden
                  />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              asChild
              className={cn("mt-6 w-full", p.elite && "bg-gold text-elite hover:bg-gold/90")}
              variant={p.price === 0 ? "outline" : "default"}
            >
              <Link to={session ? (aud === "employer" ? "/employer" : "/home") : "/login"}>
                {p.price === 0
                  ? session
                    ? "Active on your account"
                    : "Start free"
                  : session
                    ? "Included free in launch"
                    : "Get launch access"}
              </Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
  );

  if (session) {
    return (
      <AppShell wide>
        <PageHeader title="Plans" back />
        <div className="px-4 lg:px-0">{body}</div>
      </AppShell>
    );
  }

  return (
    <div>
      <PublicHeader />
      {body}
      <PublicFooter />
    </div>
  );
}
