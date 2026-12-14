import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { sessionQuery } from "@/lib/career-queries";
import { toCandidate } from "@/lib/career";
import { demoCandidate } from "@/lib/demo-data";

/** The signed-in account, or null for visitors (who see the labelled demo workspace). */
export function useSession() {
  return useQuery(sessionQuery).data ?? null;
}

/** Matching input: the member's own Career ID when signed in, the demo candidate otherwise. */
export function useCandidate() {
  const s = useSession();
  return s?.profile ? toCandidate(s.profile) : demoCandidate;
}

export function useSignOut() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/login", replace: true });
  };
}
