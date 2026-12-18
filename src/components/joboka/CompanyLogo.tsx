import { cn } from "@/lib/utils";
import type { LogoVariant } from "@/lib/joboka-types";

/** Geometric company emblem marks. */
export function CompanyLogo({ variant, className }: { variant: LogoVariant; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-card",
        className,
      )}
    >
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        {variant === "sunrise" && (
          <>
            <path d="M4 22 L16 6 L28 22 Z" fill="#F2A541" />
            <path d="M4 22 Q16 14 28 22 L28 26 L4 26 Z" fill="#2F8FCE" />
            <path d="M10 22 L16 13 L22 22 Z" fill="#E3672E" opacity=".85" />
          </>
        )}
        {variant === "leaf" && (
          <>
            <circle cx="16" cy="16" r="12" fill="#2E8B3D" />
            <path d="M16 4 A12 12 0 0 1 16 28 Z" fill="#7CC04B" />
          </>
        )}
        {variant === "orb" && (
          <>
            <circle cx="16" cy="16" r="12" fill="#1E6FD9" />
            <circle cx="13" cy="13" r="6" fill="#5FB0FF" />
          </>
        )}
        {variant === "violet" && <ellipse cx="16" cy="18" rx="12" ry="9" fill="#6B4FC8" />}
        {variant === "block" && (
          <>
            <rect x="5" y="5" width="22" height="22" rx="4" fill="#075B43" />
            <path d="M11 16h10M16 11v10" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
      </svg>
    </span>
  );
}
