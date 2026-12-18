import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { Button } from "@/components/ui/button";
import { listPublicPlansFn } from "@/lib/ecosystem-fns";
import { plans as defaultPlans } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Joboka" },
      {
        name: "description",
        content: "Joboka plans for professionals and employers. Job seekers start free.",
      },
      { property: "og:title", content: "Pricing — Joboka" },
      { property: "og:description", content: "Plans for professionals and employers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Pricing,
});

function Pricing() {
  const [aud, setAud] = useState<"candidate" | "employer">("candidate");
  const { data: livePlans } = useQuery({
    queryKey: ["public-plans"],
    queryFn: () => listPublicPlansFn(),
    initialData: defaultPlans.map((p) => ({ ...p, elite: Boolean(p.elite), active: true })),
  });
  const list = livePlans.filter((p) => p.audience === aud);
  return (
    <div>
      <PublicHeader />
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <h1 className="text-3xl font-bold md:text-4xl">Simple plans</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">
          Receiving proposals, accepting matches and messaging matched employers is always free.
          Paid plans never raise your compatibility score.
        </p>
        <div
          role="tablist"
          className="mt-6 inline-flex rounded-lg border border-border bg-card p-1"
        >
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
              <h2 className="font-sans text-lg font-semibold">{p.name}</h2>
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
                      className={cn(
                        "mt-0.5 size-4 shrink-0",
                        p.elite ? "text-gold" : "text-primary",
                      )}
                      aria-hidden
                    />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                className={cn("mt-6 w-full", p.elite && "bg-gold text-elite hover:bg-gold/90")}
                variant={p.price === 0 ? "outline" : "default"}
                onClick={() =>
                  toast(p.price === 0 ? "You're on Basic" : "Paid billing opening soon", {
                    description:
                      p.price === 0
                        ? "Basic is free forever."
                        : "Core Joboka features are free during launch. No charge was made.",
                  })
                }
              >
                {p.price === 0 ? "Current plan" : `Choose ${p.name}`}
              </Button>
            </article>
          ))}
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
