import { useClerk } from "@clerk/tanstack-react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toCandidate } from "@/lib/career";
import { sessionQuery } from "@/lib/career-queries";
import { EMPTY_GUEST_CANDIDATE } from "@/lib/joboka-types";
import { syncPendingRoleFn } from "@/lib/career-fns";

export const PENDING_ROLE_STORAGE_KEY = "joboka_pending_role";

/** The signed-in Clerk + PostgreSQL account, or null for guests. */
export function useSession() {
  const query = useQuery(sessionQuery);
  const qc = useQueryClient();

  useEffect(() => {
    if (!query.data || query.data.dbConnected === false || typeof window === "undefined") return;
    try {
      const pending = window.sessionStorage.getItem(PENDING_ROLE_STORAGE_KEY);
      if (pending === "seeker" || pending === "employer" || pending === "both") {
        window.sessionStorage.removeItem(PENDING_ROLE_STORAGE_KEY);
        if (query.data.profile.account_type !== pending) {
          void syncPendingRoleFn({ data: { accountType: pending } }).then(() =>
            qc.invalidateQueries({ queryKey: ["session"] }),
          );
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [qc, query.data]);

  return query.data ?? null;
}

/** Matching input: the member's own Career ID when signed in, empty guest profile otherwise. */
export function useCandidate() {
  const s = useSession();
  return s?.profile ? toCandidate(s.profile) : EMPTY_GUEST_CANDIDATE;
}

/** Real role helpers derived from the authenticated PostgreSQL profile. */
export function useAccountRole() {
  const s = useSession();
  const type =
    s?.profile.account_type === "employer" || s?.profile.account_type === "both"
      ? s.profile.account_type
      : ("seeker" as const);
  return {
    accountType: type,
    isSignedIn: Boolean(s),
    isSeeker: !s || type === "seeker" || type === "both",
    isEmployer: Boolean(s && (type === "employer" || type === "both")),
    isPureEmployer: Boolean(s && type === "employer"),
    isPureSeeker: Boolean(s && type === "seeker"),
  };
}

export function useSignOut() {
  const qc = useQueryClient();
  const clerk = useClerk();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await clerk.signOut({ redirectUrl: "/login" });
  };
}
