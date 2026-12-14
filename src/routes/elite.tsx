import { createFileRoute, Link } from "@tanstack/react-router";
import { Crown, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { JobCard } from "@/components/joboka/JobCard";
import { jobs } from "@/lib/demo-data";

export const Route = createFileRoute("/elite")({
  head: () => ({ meta: [{ title: "Joboka Elite — Confidential executive recruitment" }, { name: "description", content: "Joboka Elite connects verified senior professionals with executive recruiters, privately." }, { property: "og:title", content: "Joboka Elite" }, { property: "og:description", content: "Confidential executive recruitment in Kerala." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Elite,
});

function Elite() {
  return (
    <div>
      <PublicHeader />
      <section className="bg-elite text-elite-foreground">
        <div className="mx-auto max-w-6xl px-4 py-16 md:px-6 md:py-24">
          <Crown className="size-10 text-gold" strokeWidth={1.5} aria-hidden />
          <h1 className="mt-5 max-w-2xl text-4xl font-bold leading-tight md:text-5xl">Executive careers, handled discreetly.</h1>
          <p className="mt-4 max-w-xl text-lg text-elite-foreground/75">For CEOs, CFOs, CTOs, directors, chartered accountants and senior specialists. Elite status is earned through verified credentials — never bought.</p>
          <button type="button" onClick={() => toast("Elite applications", { description: "Applications open once verified accounts are live." })} className="mt-8 inline-flex h-12 items-center rounded-[9px] bg-gold px-6 text-sm font-semibold text-elite">Apply for Elite</button>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-14 md:grid-cols-3 md:px-6">
        {[[EyeOff, "Anonymous discovery", "Recruiters see your expertise, not your name, until you choose to disclose it."], [Lock, "Hidden current employer", "Block specific companies and keep your current employer out of view."], [ShieldCheck, "Verified on both sides", "Every Elite professional and executive recruiter is credential-checked."]].map(([I, t, d]) => {
          const Icon = I as typeof Lock;
          return <div key={t as string} className="border-t-2 border-gold pt-4"><Icon className="size-6 text-foreground" aria-hidden /><h2 className="mt-3 font-sans text-base font-semibold">{t as string}</h2><p className="mt-1 text-sm text-muted-foreground">{d as string}</p></div>;
        })}
      </section>
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-6">
        <div className="flex items-end justify-between"><h2 className="text-2xl font-bold">Elite opportunities</h2><Link to="/jobs" search={{ tab: "elite" }} className="text-sm font-semibold text-primary">See all</Link></div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">{jobs.filter((j) => j.elite).map((j) => <JobCard key={j.id} job={j} />)}</div>
        <p className="mt-3 text-xs text-muted-foreground">Demonstration data.</p>
      </section>
      <PublicFooter />
    </div>
  );
}
