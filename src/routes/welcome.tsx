import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/joboka/Logo";
import { cn } from "@/lib/utils";
import hero from "@/assets/welcome_professional.jpg.asset.json";

export const Route = createFileRoute("/welcome")({
  head: () => ({
    meta: [
      { title: "Welcome to Joboka" },
      {
        name: "description",
        content: "Find the right job or the right talent with Joboka's two-way proposals.",
      },
      { property: "og:title", content: "Welcome to Joboka" },
      { property: "og:description", content: "Your Career. Your Match." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});

const slides = [
  {
    h: "Find the right job or the right talent.",
    p: "A smarter, two-way platform that connects professionals and employers through mutual proposals.",
  },
  {
    h: "Proposals, not applications.",
    p: "Send a proposal for a vacancy — or receive one. When both sides agree, you're matched.",
  },
  {
    h: "Chat only after you match.",
    p: "Your contact details stay private until you accept. Interviews and offers happen right in Joboka.",
  },
];

function Welcome() {
  const [splash, setSplash] = useState(true);
  const [i, setI] = useState(0);
  const nav = useNavigate();
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1400);
    return () => clearTimeout(t);
  }, []);

  if (splash) {
    return (
      <button
        type="button"
        onClick={() => setSplash(false)}
        className="flex min-h-dvh w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_top_left,var(--primary-dark),var(--primary-deep)_70%)] text-primary-foreground"
        aria-label="Continue"
      >
        <Logo light size="lg" />
        <p className="mt-4 text-lg text-primary-foreground/90">Your Career. Your Match.</p>
        <span className="mt-24 h-1 w-24 overflow-hidden rounded-full bg-primary-foreground/20">
          <span className="block h-full w-1/2 animate-pulse rounded-full bg-[#7CC04B]" />
        </span>
      </button>
    );
  }

  const s = slides[i] ?? slides[0]!;
  const last = i === slides.length - 1;
  return (
    <div className="flex min-h-dvh flex-col bg-card md:items-center md:justify-center md:bg-background">
      <div className="relative flex w-full flex-1 flex-col overflow-hidden md:max-w-4xl md:flex-none md:flex-row md:rounded-2xl md:border md:border-border md:bg-card">
        <div className="flex items-center justify-between px-5 pt-5 md:absolute md:inset-x-0 md:top-0 md:z-10">
          <Logo />
          <Link
            to="/role"
            className="grid h-11 place-items-center px-2 text-sm font-medium text-muted-foreground"
          >
            Skip
          </Link>
        </div>
        <div className="relative mt-2 h-[48dvh] md:mt-0 md:h-auto md:w-1/2 md:pt-16">
          <div
            className="absolute -left-10 top-6 h-[90%] w-[85%] rounded-[50%_50%_45%_55%/60%_40%_60%_40%] bg-primary/80"
            aria-hidden
          />
          <img
            src={hero.url}
            alt="A smiling young professional holding a laptop"
            fetchPriority="high"
            className="relative ml-auto h-full w-[85%] object-cover object-top [mask-image:linear-gradient(to_bottom,black_75%,transparent)]"
          />
        </div>
        <div className="flex flex-1 flex-col px-6 pb-8 md:justify-center md:px-10 md:pt-16">
          <h1 className="text-[28px] font-bold leading-tight md:text-4xl">{s.h}</h1>
          <p className="mt-3 text-base text-muted-foreground">{s.p}</p>
          <div className="mt-auto flex items-center justify-between pt-8">
            <div className="flex gap-1.5" role="tablist" aria-label="Slides">
              {slides.map((_, n) => (
                <button
                  key={n}
                  type="button"
                  role="tab"
                  aria-selected={n === i}
                  aria-label={`Slide ${n + 1}`}
                  onClick={() => setI(n)}
                  className="grid size-6 place-items-center"
                >
                  <span
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      n === i ? "w-4 bg-primary" : "w-1.5 bg-border",
                    )}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label={last ? "Get started" : "Next"}
              onClick={() => (last ? nav({ to: "/role" }) : setI(i + 1))}
              className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary-dark"
            >
              <ArrowRight className="size-6" />
            </button>
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-primary">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
