import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { demoConversations, demoProposals, type ChatMessage, type Conversation, type Proposal, type ProposalStatus } from "./demo-data";

interface Store {
  saved: Set<string>;
  toggleSaved: (jobId: string) => void;
  proposals: Proposal[];
  setProposalStatus: (id: string, status: ProposalStatus) => void;
  sendProposal: (p: Omit<Proposal, "id" | "direction" | "status" | "when">) => { ok: boolean; reason?: string };
  conversations: Conversation[];
  sendMessage: (conversationId: string, text: string) => void;
  setInterviewStatus: (conversationId: string, messageId: string, status: NonNullable<ChatMessage["interview"]>["status"]) => void;
}

const Ctx = createContext<Store | null>(null);

const nowTime = () => new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Set<string>>(() => new Set(["hr-coordinator"]));
  const [proposals, setProposals] = useState<Proposal[]>(demoProposals);
  const [conversations, setConversations] = useState<Conversation[]>(demoConversations);

  const toggleSaved = useCallback((id: string) => {
    setSaved((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }, []);

  const setProposalStatus = useCallback((id: string, status: ProposalStatus) => {
    setProposals((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target || target.status !== "PENDING") return prev;
      if (status === "ACCEPTED") {
        setConversations((cs) =>
          cs.some((c) => c.companyId === target.companyId)
            ? cs
            : [{ id: `c-${id}`, companyId: target.companyId, messages: [] }, ...cs],
        );
      }
      return prev.map((p) => (p.id === id ? { ...p, status } : p));
    });
  }, []);

  const sendProposal: Store["sendProposal"] = (p) => {
    if (proposals.some((x) => x.jobId === p.jobId && x.direction === "sent" && x.status === "PENDING"))
      return { ok: false, reason: "You already have a pending proposal for this vacancy." };
    setProposals((prev) => [{ ...p, id: `s-${prev.length + 1}-${p.jobId}`, direction: "sent", status: "PENDING", when: "Just now" }, ...prev]);
    return { ok: true };
  };

  const sendMessage = useCallback((cid: string, text: string) => {
    setConversations((cs) =>
      cs.map((c) => (c.id === cid ? { ...c, messages: [...c.messages, { id: `m${c.messages.length + 1}`, from: "me", text, time: nowTime(), read: false }] } : c)),
    );
  }, []);

  const setInterviewStatus: Store["setInterviewStatus"] = useCallback((cid, mid, status) => {
    setConversations((cs) =>
      cs.map((c) =>
        c.id === cid
          ? { ...c, messages: c.messages.map((m) => (m.id === mid && m.interview ? { ...m, interview: { ...m.interview, status } } : m)) }
          : c,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({ saved, toggleSaved, proposals, setProposalStatus, sendProposal, conversations, sendMessage, setInterviewStatus }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [saved, proposals, conversations],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDemoStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useDemoStore must be used inside DemoStoreProvider");
  return v;
}
