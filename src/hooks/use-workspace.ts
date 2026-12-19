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
  type WorkspaceSnapshot,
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
      const prev = qc.getQueryData<WorkspaceSnapshot>(["workspace"]);
      qc.setQueryData<WorkspaceSnapshot>(["workspace"], (old) => {
        if (!old) return old;
        const exists = old.savedJobIds.includes(jobId);
        return {
          ...old,
          savedJobIds: exists
            ? old.savedJobIds.filter((id) => id !== jobId)
            : [...old.savedJobIds, jobId],
        };
      });
      try {
        await toggleSavedJobFn({ data: { jobId } });
        void refreshWorkspace();
      } catch {
        if (prev) qc.setQueryData(["workspace"], prev);
        toast.error("Could not update saved job.");
      }
    },
    [qc, refreshWorkspace, session],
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
        void refreshWorkspace();
      }
      return res;
    },
    [refreshWorkspace, session],
  );

  const setProposalStatus = useCallback(
    async (id: string, status: Extract<ProposalStatus, "ACCEPTED" | "DECLINED" | "WITHDRAWN">) => {
      const prev = qc.getQueryData<WorkspaceSnapshot>(["workspace"]);
      qc.setQueryData<WorkspaceSnapshot>(["workspace"], (old) => {
        if (!old) return old;
        return {
          ...old,
          proposals: old.proposals.map((p) =>
            p.id === id
              ? {
                  ...p,
                  status,
                  pipelineStage: status === "ACCEPTED" ? "shortlisted" : "not_selected",
                }
              : p,
          ),
        };
      });
      try {
        await updateProposalStatusFn({ data: { id, status } });
        void refreshWorkspace();
      } catch {
        if (prev) qc.setQueryData(["workspace"], prev);
        toast.error("Could not update proposal status.");
      }
    },
    [qc, refreshWorkspace],
  );

  const sendMessage = useCallback(
    async (conversationId: string, text: string) => {
      const prev = qc.getQueryData<WorkspaceSnapshot>(["workspace"]);
      qc.setQueryData<WorkspaceSnapshot>(["workspace"], (old) => {
        if (!old) return old;
        return {
          ...old,
          conversations: old.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: `opt-${Date.now()}`,
                      from: "me" as const,
                      text,
                      time: "Just now",
                      read: false,
                    },
                  ],
                }
              : c,
          ),
        };
      });
      try {
        await sendChatMessageFn({ data: { conversationId, text } });
        void refreshWorkspace();
      } catch {
        if (prev) qc.setQueryData(["workspace"], prev);
        toast.error("Could not send message.");
      }
    },
    [qc, refreshWorkspace],
  );

  const setInterviewStatus = useCallback(
    async (
      conversationId: string,
      messageId: string,
      status: NonNullable<ChatMessage["interview"]>["status"],
    ) => {
      const prev = qc.getQueryData<WorkspaceSnapshot>(["workspace"]);
      qc.setQueryData<WorkspaceSnapshot>(["workspace"], (old) => {
        if (!old) return old;
        return {
          ...old,
          conversations: old.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === messageId && m.interview
                      ? { ...m, interview: { ...m.interview, status } }
                      : m,
                  ),
                }
              : c,
          ),
        };
      });
      try {
        await updateInterviewStatusFn({ data: { conversationId, messageId, status } });
        void refreshWorkspace();
      } catch {
        if (prev) qc.setQueryData(["workspace"], prev);
        toast.error("Could not update interview status.");
      }
    },
    [qc, refreshWorkspace],
  );

  const markNotificationsRead = useCallback(async () => {
    if (!session) return;
    qc.setQueryData<WorkspaceSnapshot>(["workspace"], (old) =>
      old ? { ...old, notifications: old.notifications.map((n) => ({ ...n, read: true })) } : old,
    );
    try {
      await markNotificationsReadFn();
      void refreshWorkspace();
    } catch {
      // ignore
    }
  }, [qc, refreshWorkspace, session]);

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
