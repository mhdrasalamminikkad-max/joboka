import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";
import { useSession } from "@/hooks/use-session";
import {
  markNotificationsReadFn,
  sendChatMessageFn,
  sendProposalFn,
  toggleSavedJobFn,
  updateInterviewStatusFn,
  updateProposalStatusFn,
} from "@/lib/career-fns";
import { marketplaceQuery, workspaceQuery } from "@/lib/career-queries";
import type { ChatMessage, Company, ProposalStatus } from "@/lib/joboka-types";

export function useWorkspace() {
  const qc = useQueryClient();
  const session = useSession();
  const market = useQuery(marketplaceQuery());
  const workspace = useQuery(workspaceQuery());

  const companies = useMemo(() => market.data?.companies ?? [], [market.data]);
  const jobs = useMemo(() => market.data?.jobs ?? [], [market.data]);
  const saved = useMemo(
    () => new Set(workspace.data?.savedJobIds ?? []),
    [workspace.data?.savedJobIds],
  );
  const proposals = useMemo(() => workspace.data?.proposals ?? [], [workspace.data?.proposals]);
  const conversations = useMemo(
    () => workspace.data?.conversations ?? [],
    [workspace.data?.conversations],
  );
  const notifications = useMemo(
    () => workspace.data?.notifications ?? [],
    [workspace.data?.notifications],
  );

  const companyMap = useMemo(() => {
    const map = new Map<string, Company>();
    for (const c of companies) {
      map.set(c.id, c);
    }
    return map;
  }, [companies]);

  const getCompany = useCallback((companyId: string) => companyMap.get(companyId), [companyMap]);

  const refreshWorkspace = useCallback(
    () => qc.invalidateQueries({ queryKey: ["workspace"] }),
    [qc],
  );

  const toggleSaved = useCallback(
    async (jobId: string) => {
      if (!session) {
        toast.info("Sign in to save jobs");
        return;
      }
      try {
        await toggleSavedJobFn({ data: { jobId } });
        await refreshWorkspace();
      } catch {
        toast.error("Could not update saved job.");
      }
    },
    [refreshWorkspace, session],
  );

  const sendProposal = useCallback(
    async (input: {
      jobId: string;
      companyId: string;
      role: string;
      salary: string;
      message: string;
      availability: string;
    }) => {
      if (!session) {
        return { ok: false as const, reason: "Please sign in to send a proposal." };
      }
      const res = await sendProposalFn({ data: input });
      if (res.ok) {
        await refreshWorkspace();
      }
      return res;
    },
    [refreshWorkspace, session],
  );

  const setProposalStatus = useCallback(
    async (id: string, status: Extract<ProposalStatus, "ACCEPTED" | "DECLINED" | "WITHDRAWN">) => {
      try {
        await updateProposalStatusFn({ data: { id, status } });
        await refreshWorkspace();
      } catch {
        toast.error("Could not update proposal status.");
      }
    },
    [refreshWorkspace],
  );

  const sendMessage = useCallback(
    async (conversationId: string, text: string) => {
      try {
        await sendChatMessageFn({ data: { conversationId, text } });
        await refreshWorkspace();
      } catch {
        toast.error("Could not send message.");
      }
    },
    [refreshWorkspace],
  );

  const setInterviewStatus = useCallback(
    async (
      conversationId: string,
      messageId: string,
      status: NonNullable<ChatMessage["interview"]>["status"],
    ) => {
      try {
        await updateInterviewStatusFn({ data: { conversationId, messageId, status } });
        await refreshWorkspace();
      } catch {
        toast.error("Could not update interview status.");
      }
    },
    [refreshWorkspace],
  );

  const markNotificationsRead = useCallback(async () => {
    if (!session) return;
    try {
      await markNotificationsReadFn();
      await refreshWorkspace();
    } catch {
      // ignore
    }
  }, [refreshWorkspace, session]);

  return {
    companies,
    jobs,
    getCompany,
    saved,
    toggleSaved,
    proposals,
    setProposalStatus,
    sendProposal,
    conversations,
    notifications,
    markNotificationsRead,
    sendMessage,
    setInterviewStatus,
    isLoading: market.isPending || workspace.isPending,
  };
}
