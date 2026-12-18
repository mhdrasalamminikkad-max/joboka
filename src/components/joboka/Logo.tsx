import { cn } from "@/lib/utils";

/** JOBOKA mark: a "j" whose stem curls into a leaf swoosh, in brand greens. */
export function LogoMark({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <svg viewBox="0 0 40 44" className={cn("h-7 w-auto", className)} aria-hidden="true">
      <path d="M4 30c3 7 10 10 16 8-6 4-15 2-18-5z" fill={light ? "#B9E38A" : "#7CC04B"} />
      <path
        d="M25 14v15c0 7-5 12-12 12-3 0-6-1-8-3 3 1 6 1 8 0 4-2 6-5 6-10V14z"
        fill={light ? "#FFFFFF" : "#075B43"}
      />
      <circle cx="22.2" cy="7" r="3.6" fill={light ? "#B9E38A" : "#7CC04B"} />
      <path
        d="M28 18c5 0 9 3 10 8-3-2-6-3-10-3z"
        fill={light ? "#B9E38A" : "#3FA34D"}
        opacity="0.9"
      />
    </svg>
  );
}

export function Logo({
  className,
  light = false,
  size = "md",
}: {
  className?: string;
  light?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const text = size === "lg" ? "text-5xl" : size === "sm" ? "text-xl" : "text-2xl";
  const mark = size === "lg" ? "h-16" : size === "sm" ? "h-6" : "h-7";
  return (
    <span className={cn("inline-flex items-end gap-1", className)} aria-label="Joboka">
      <LogoMark className={mark} light={light} />
      <span
        className={cn(
          "font-display font-bold leading-none tracking-tight",
          text,
          light ? "text-primary-foreground" : "text-primary-deep",
        )}
      >
        joboka
      </span>
    </span>
  );
}
