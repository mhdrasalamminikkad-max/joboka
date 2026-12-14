import { BadgeCheck, ChevronLeft } from "lucide-react";
import { useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function VerifiedBadge({ className, label = true }: { className?: string; label?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md bg-secondary px-1.5 py-0.5 text-xs font-medium text-primary", className)}>
      <BadgeCheck className="size-3.5" aria-hidden />
      {label ? "Verified" : <span className="sr-only">Verified</span>}
    </span>
  );
}

export function BackButton({ fallback = "/home" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Go back"
      onClick={() => { if (window.history.length > 1) router.history.back(); else void router.navigate({ to: fallback }); }}
      className="-ml-2 grid size-11 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted"
    >
      <ChevronLeft className="size-6" />
    </button>
  );
}

export function PageHeader({ title, back, actions, className }: { title: ReactNode; back?: boolean; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn("sticky top-0 z-20 flex h-14 items-center gap-1 border-b border-border/60 bg-background/95 px-4 backdrop-blur lg:static lg:h-16 lg:border-0 lg:bg-transparent lg:px-0", className)}>
      {back && <BackButton />}
      <h1 className="min-w-0 flex-1 truncate text-xl font-bold text-foreground lg:text-2xl">{title}</h1>
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </header>
  );
}

export function DemoNotice({ className }: { className?: string }) {
  return (
    <p className={cn("rounded-md border border-dashed border-border bg-card px-3 py-2 text-xs text-muted-foreground", className)}>
      Demonstration data — sample companies and people shown until real accounts are connected.
    </p>
  );
}

export function IconButton({ label, children, onClick, className }: { label: string; children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className={cn("grid size-11 place-items-center rounded-lg text-foreground transition-colors hover:bg-muted", className)}>
      {children}
    </button>
  );
}
