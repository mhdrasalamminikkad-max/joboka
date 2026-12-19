import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Crown,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { JobCard } from "@/components/joboka/JobCard";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { PostJobDialog } from "@/components/joboka/PostJobDialog";
import { EnhancerHeroAnimation } from "@/components/joboka/EnhancerHeroAnimation";
import { useAccountRole } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Joboka — Find the right job or the right talent in Kerala" },
      {
        name: "description",
        content:
          "A smarter, two-way platform that connects professionals and employers in Kerala through mutual proposals.",
      },
      { property: "og:title", content: "Joboka — Find the right job or the right talent" },
      {
        property: "og:description",
        content:
          "Professionals and employers discover each other and connect through mutual proposals.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const categories = [
  "Marketing",
  "Sales",
  "Human Resources",
  "Information Technology",
  "Healthcare",
  "Finance",
  "Hospitality",
  "Education",
];
const steps = [
  {
    icon: Search,
    t: "Discover",
    d: "Browse verified vacancies or professionals, with a transparent compatibility score.",
  },
  {
    icon: Send,
    t: "Send a proposal",
    d: "Either side can propose — for a specific vacancy, with a personal note.",
  },
  {
    icon: HeartHandshake,
    t: "Mutual match",
    d: "When the other side accepts, you're matched. No cold applications into the void.",
  },
  {
    icon: MessageSquare,
    t: "Talk and hire",
    d: "Private chat, interview invitations and offers — all in one place.",
  },
];
const faqs: Array<[string, string]> = [
  [
    "Is Joboka free for job seekers?",
    "Yes. Receiving proposals, accepting matches and messaging matched employers is always free on the Basic plan.",
  ],
  [
    "Who can send me a proposal?",
    "Only verified employers with an active vacancy can send recruitment proposals.",
  ],
  [
    "How is the compatibility score calculated?",
    "From skills (35%), experience (20%), salary (15%), location and work mode (10%), qualifications (10%) and career preferences (10%). Paid plans never change your score.",
  ],
  [
    "Can my current employer see me?",
    "With confidential mode you can hide your current employer and block specific companies from seeing your profile.",
  ],
];

function Landing() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  return (
    <div className="bg-background">
      <PublicHeader />
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-12 pt-8 md:grid-cols-[0.95fr_1.15fr] md:gap-10 md:px-6 md:pt-14 lg:grid-cols-[0.9fr_1.25fr]">
        <div>
          <p className="text-sm font-semibold text-primary">Professional matchmaking for Kerala</p>
          <h1 className="mt-3 text-4xl font-bold leading-[1.1] text-foreground md:text-5xl">
            Find the right job or the right talent.
          </h1>
          <p className="mt-4 max-w-md text-base text-muted-foreground md:text-lg">
            A smarter, two-way platform that connects professionals and employers through mutual
            proposals.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              nav({ to: "/jobs", search: { q: q || undefined, location: loc || undefined } });
            }}
            className="mt-7 grid gap-2 rounded-xl border border-border bg-card p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto]"
          >
            <label className="flex h-12 items-center gap-2 px-3">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <span className="sr-only">Job title, company or skill</span>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Job title, company or skill"
                className="min-w-0 flex-1 bg-transparent text-sm outline-hidden"
              />
            </label>
            <label className="flex h-12 items-center gap-2 border-border px-3 sm:border-l">
              <MapPin className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <span className="sr-only">Location</span>
              <input
                value={loc}
                onChange={(e) => setLoc(e.target.value)}
                placeholder="Kochi, Kozhikode…"
                className="min-w-0 flex-1 bg-transparent text-sm outline-hidden"
              />
            </label>
            <Button type="submit" size="lg">
              Search
            </Button>
          </form>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/jobs">
                <Briefcase /> Find a Job
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/role">Hire Talent</Link>
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-2xl md:max-w-none">
          <EnhancerHeroAnimation />
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-10 md:px-6">
          <h2 className="text-xl font-bold">Popular categories</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c}
                to="/jobs"
                search={{ q: c }}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium hover:border-primary hover:text-primary"
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 md:px-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">Selected opportunities</h2>
          <Link to="/jobs" className="text-sm font-semibold text-primary">
            See all jobs
          </Link>
        </div>
        <OpportunitiesGrid />
      </section>

      <section className="bg-card">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6">
          <h2 className="text-2xl font-bold">How Joboka works</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Inspired by proposal-based matchmaking: both sides choose each other before anyone
            shares contact details.
          </p>
          <ol className="mt-8 grid gap-6 md:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="border-t-2 border-primary pt-4">
                <span className="text-xs font-semibold text-muted-foreground">0{i + 1}</span>
                <s.icon className="mt-2 size-6 text-primary" aria-hidden />
                <h3 className="mt-3 font-sans text-base font-semibold">{s.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 py-14 md:grid-cols-2 md:px-6">
        <div className="rounded-xl border border-border bg-card p-6 md:p-8">
          <ShieldCheck className="size-7 text-primary" aria-hidden />
          <h2 className="mt-4 text-2xl font-bold">For employers</h2>
          <p className="mt-2 text-muted-foreground">
            Post a vacancy, see professionals ranked by an explainable score, and send proposals to
            the people you actually want to meet.
          </p>
          <Button asChild className="mt-6">
            <Link to="/role">Start hiring</Link>
          </Button>
        </div>
        <div className="rounded-xl bg-elite p-6 text-elite-foreground md:p-8">
          <Crown className="size-7 text-gold" aria-hidden />
          <h2 className="mt-4 text-2xl font-bold">Joboka Elite</h2>
          <p className="mt-2 text-elite-foreground/75">
            Confidential executive recruitment for verified senior professionals. Elite status is
            earned by credentials, never bought.
          </p>
          <Link
            to="/elite"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-[9px] border border-gold/60 px-5 text-sm font-semibold text-gold hover:bg-gold/10"
          >
            Explore Elite <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 md:grid-cols-[1fr_1.5fr] md:px-6">
          <div>
            <h2 className="text-2xl font-bold">Plans</h2>
            <p className="mt-2 text-muted-foreground">
              Professionals start free. Paid plans add analytics and advanced filters — never a
              higher match score.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/pricing">See pricing</Link>
            </Button>
          </div>
          <Accordion type="single" collapsible>
            {faqs.map(([q, a]) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left text-base">{q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}

function OpportunitiesGrid() {
  const { jobs, isLoading } = useWorkspace();
  const { isPureSeeker } = useAccountRole();
  const visible = jobs.filter((j) => !j.elite).slice(0, 6);

  if (isLoading) {
    return (
      <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-xl border border-border bg-muted/40" />
        ))}
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div className="mt-5 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <p className="font-semibold">No live vacancies posted yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Real roles published by verified Kerala employers appear here automatically.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          {isPureSeeker ? (
            <>
              <Button asChild size="sm">
                <Link to="/profile">Complete your Career ID</Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link to="/feed">Career Feed</Link>
              </Button>
            </>
          ) : (
            <>
              <PostJobDialog trigger={<Button size="sm">Post the first job</Button>} />
              <Button asChild size="sm" variant="outline">
                <Link to="/role">Complete your profile</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-5 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
      {visible.map((j) => (
        <JobCard key={j.id} job={j} />
      ))}
    </div>
  );
}
