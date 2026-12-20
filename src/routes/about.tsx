import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/joboka/AppShell";
import { PublicFooter, PublicHeader } from "@/components/joboka/PublicHeader";
import { PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Joboka — Professional matchmaking" },
      {
        name: "description",
        content:
          "Joboka's mission: connect Kerala's professionals and employers through mutual, respectful proposals.",
      },
      { property: "og:title", content: "About Joboka" },
      { property: "og:description", content: "Professional matchmaking, built in Kerala." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const session = useSession();

  const article = (
    <article
      className={session ? "max-w-3xl px-4 py-6 lg:px-0" : "mx-auto max-w-3xl px-4 py-14 md:px-6"}
    >
      {!session && <p className="text-sm font-semibold text-primary">About Joboka</p>}
      <h1
        className={
          session ? "text-3xl font-bold leading-tight" : "mt-2 text-4xl font-bold leading-tight"
        }
      >
        Hiring should feel like a mutual choice.
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        Joboka borrows the best idea from matrimonial proposals — both sides choose each other — and
        applies it to careers.
      </p>
      {[
        [
          "Mission",
          "Help every professional in Kerala find work that fits, and every employer find people who want to be there.",
        ],
        [
          "Vision",
          "A recruitment market built on respect, transparency and consent, starting in Kerala and growing across India.",
        ],
        [
          "Philosophy",
          "No cold CV dumps, no spam calls. Contact details stay private until a proposal is accepted. Compatibility scores are explained, never bought.",
        ],
        [
          "How it works",
          "Discover → Compatibility → Proposal → Mutual Match → Chat → Interview → Offer → Hiring.",
        ],
      ].map(([h, p]) => (
        <section key={h} className="mt-8 border-t border-border pt-6">
          <h2 className="text-xl font-bold">{h}</h2>
          <p className="mt-2 leading-relaxed text-foreground/85">{p}</p>
        </section>
      ))}
      <Button asChild size="lg" className="mt-8">
        <Link to={session ? "/home" : "/welcome"}>{session ? "Back to Home" : "Get started"}</Link>
      </Button>
    </article>
  );

  if (session) {
    return (
      <AppShell>
        <PageHeader title="About Joboka" back />
        {article}
      </AppShell>
    );
  }

  return (
    <div>
      <PublicHeader />
      {article}
      <PublicFooter />
    </div>
  );
}
