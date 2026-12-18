import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Download, MapPin } from "lucide-react";
import { Logo } from "@/components/joboka/Logo";
import { VerifiedBadge } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { CATEGORIES } from "@/lib/career";
import { getPublicCareerProfileFn, type PublicProfileDto } from "@/lib/career-fns";

export const Route = createFileRoute("/id/$careerId")({
  head: ({ params }) => ({
    meta: [
      { title: `Career ID ${params.careerId.toUpperCase()} — Joboka` },
      {
        name: "description",
        content: "A JOBOKA Career ID: a professional's permanent career identity.",
      },
      { property: "og:title", content: "JOBOKA Career ID" },
      {
        property: "og:description",
        content: "A professional's permanent career identity on JOBOKA.",
      },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PublicCareerId,
});

type PublicProfile = PublicProfileDto;

function PublicCareerId() {
  const { careerId } = Route.useParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["public-career-id", careerId],
    queryFn: () => getPublicCareerProfileFn({ data: { careerId } }),
  });

  return (
    <div className="min-h-dvh bg-background print:bg-white">
      <header className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 print:hidden">
        <Link to="/" aria-label="Joboka home">
          <Logo size="sm" />
        </Link>
        {data && (
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Download /> Download résumé
          </Button>
        )}
      </header>
      <main className="mx-auto max-w-3xl px-4 pb-16">
        {isPending && (
          <p className="py-20 text-center text-sm text-muted-foreground">Loading Career ID…</p>
        )}
        {isError && (
          <p className="py-20 text-center text-sm">
            This Career ID could not be loaded. Please try again.
          </p>
        )}
        {!isPending && !isError && !data && (
          <div className="py-20 text-center">
            <h1 className="text-2xl font-bold">This Career ID is private</h1>
            <p className="mt-2 text-muted-foreground">
              The owner has not shared it, or the link is incorrect.
            </p>
            <Link to="/" className="mt-4 inline-block font-semibold text-primary">
              Go to JOBOKA
            </Link>
          </div>
        )}
        {data && (
          <article className="rounded-2xl border border-border bg-card p-6 print:border-0 print:p-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              JOBOKA Career ID · {data.career_id}
            </p>
            <div className="mt-2 flex items-center gap-4">
              {data.avatar_url && (
                <img
                  src={data.avatar_url}
                  alt={data.full_name}
                  className="size-16 rounded-full border border-border object-cover"
                />
              )}
              <div>
                <h1 className="text-3xl font-bold">{data.full_name || "JOBOKA professional"}</h1>
                {data.headline && (
                  <p className="mt-1 text-lg text-muted-foreground">{data.headline}</p>
                )}
              </div>
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {data.city && (
                <span className="flex items-center gap-1">
                  <MapPin className="size-4" aria-hidden />
                  {data.city}
                </span>
              )}
              {data.qualification && <span>{data.qualification}</span>}
              <span>
                {data.experience_years} year{data.experience_years === 1 ? "" : "s"} of experience
              </span>
              {data.availability && (
                <span className="font-medium text-primary">
                  {data.availability === "active" ? "Actively searching" : "Open to opportunities"}
                </span>
              )}
            </p>
            {data.bio && <p className="mt-5 leading-relaxed">{data.bio}</p>}
            {data.skills.length > 0 && (
              <section className="mt-6">
                <h2 className="text-base font-bold">Skills</h2>
                <p className="mt-1 text-sm">{data.skills.join(" · ")}</p>
              </section>
            )}
            {data.languages.length > 0 && (
              <section className="mt-5">
                <h2 className="text-base font-bold">Languages</h2>
                <p className="mt-1 text-sm">{data.languages.join(" · ")}</p>
              </section>
            )}
            {CATEGORIES.map((c) => {
              const list = data.entries.filter((e) => e.category === c.id);
              if (!list.length) return null;
              return (
                <section key={c.id} className="mt-6 border-t border-border pt-5">
                  <h2 className="text-base font-bold">{c.label}</h2>
                  <ul className="mt-2 space-y-3">
                    {list.map((e) => (
                      <li key={e.id} className="text-sm">
                        <p className="flex flex-wrap items-center gap-2 font-semibold">
                          {e.title}
                          {e.verified ? (
                            <VerifiedBadge />
                          ) : (
                            <span className="text-xs font-normal text-muted-foreground">
                              Self-declared
                            </span>
                          )}
                        </p>
                        <p className="text-muted-foreground">
                          {[e.organization, e.period].filter(Boolean).join(" · ")}
                        </p>
                        {e.description && <p className="mt-1">{e.description}</p>}
                        {e.link && (
                          <a
                            href={e.link}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="break-all text-primary"
                          >
                            {e.link}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <p className="mt-8 border-t border-border pt-4 text-xs text-muted-foreground">
              Entries marked Verified were checked by a JOBOKA reviewer. Everything else is
              self-declared by the professional. Contact details are shared only after a mutual
              match.
            </p>
          </article>
        )}
      </main>
    </div>
  );
}
