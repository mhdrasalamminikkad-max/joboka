import { Link } from "@tanstack/react-router";
import { ArrowRight, Crown } from "lucide-react";

export function EliteBanner() {
  return (
    <Link
      to="/elite"
      className="flex items-center gap-4 rounded-xl bg-elite px-4 py-3.5 text-elite-foreground transition-opacity hover:opacity-95"
    >
      <Crown className="size-9 shrink-0 fill-gold/30 text-gold" strokeWidth={1.5} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-semibold">Joboka Elite</span>
        <span className="block text-sm text-elite-foreground/75">
          Exclusive opportunities for experienced professionals.
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </Link>
  );
}
