import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import {
  BadgeCheck,
  CalendarDays,
  CheckCheck,
  Check,
  Flag,
  MoreVertical,
  Send,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { CompanyLogo } from "@/components/joboka/CompanyLogo";
import { ReportDialog } from "@/components/joboka/ReportDialog";
import { BackButton, PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAccountRole, useSession } from "@/hooks/use-session";
import { useWorkspace } from "@/hooks/use-workspace";
import { ensureAuthenticatedRoute } from "@/lib/career-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/messages")({
  validateSearch: z.object({ c: z.string().optional() }),
  beforeLoad: async ({ context }) => await ensureAuthenticatedRoute(context.queryClient),
  head: () => ({
    meta: [
      { title: "Messages — Joboka" },
      { name: "description", content: "Private conversations with your matches." },
      { property: "og:title", content: "Messages — Joboka" },
      { property: "og:description", content: "Private conversations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MessagesPage,
});

function MessagesPage() {
  const { c } = Route.useSearch();
  const session = useSession();
  const { isSeeker } = useAccountRole();
  const { conversations, getCompany, sendMessage, setInterviewStatus } = useWorkspace();
  const [text, setText] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const conv = conversations.find((x) => x.id === c);
  const company = conv ? getCompany(conv.companyId) : undefined;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [conv?.messages.length, c]);

  const list = (
    <ul className="divide-y divide-border">
      {conversations.map((cv) => {
        const co = getCompany(cv.companyId);
        const last = cv.messages[cv.messages.length - 1];
        return (
          <li key={cv.id}>
            <Link
              to="/messages"
              search={{ c: cv.id }}
              className={cn(
                "flex items-center gap-3 px-4 py-3 hover:bg-muted/60",
                cv.id === c && "bg-secondary/60",
              )}
            >
              {co && <CompanyLogo variant={co.logo} />}
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1 truncate font-semibold">
                  {co?.name}
                  {co?.verified && (
                    <BadgeCheck
                      className="size-4 shrink-0 fill-primary text-primary-foreground"
                      aria-label="Verified"
                    />
                  )}
                </span>
                <span className="block truncate text-sm text-muted-foreground">
                  {last
                    ? last.interview
                      ? "Interview invitation"
                      : last.text
                    : "You're matched — say hello"}
                </span>
              </span>
              <span className="text-xs text-muted-foreground">{last?.time}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!conv || !t) return;
    if (t.length > 2000) {
      toast.error("Message is too long");
      return;
    }
    void sendMessage(conv.id, t);
    setText("");
  };

  const thread = conv && company && (
    <div className="flex h-dvh flex-col bg-card lg:h-[calc(100dvh-104px)] lg:rounded-r-xl">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-border px-2 lg:px-4">
        <span className="lg:hidden">
          <BackButton fallback="/messages" />
        </span>
        <CompanyLogo variant={company.logo} className="size-10" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1 truncate font-semibold">
            {company.name}
            {company.verified && (
              <BadgeCheck
                className="size-4 shrink-0 fill-primary text-primary-foreground"
                aria-label="Verified"
              />
            )}
          </p>
          <p className="truncate text-xs text-muted-foreground">Matched · {company.location}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="More options"
              className="grid size-11 place-items-center rounded-lg hover:bg-muted"
            >
              <MoreVertical className="size-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setReportOpen(true)}>
              <Flag /> Report concern
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-4">
        <p className="mx-auto w-fit rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">
          Today
        </p>
        {conv.messages.map((m) => (
          <div key={m.id} className={cn("flex", m.from === "me" ? "justify-end" : "justify-start")}>
            {m.interview ? (
              <div className="w-full max-w-sm rounded-xl border border-primary/20 bg-bubble-out p-4">
                <div className="flex gap-3">
                  <CalendarDays className="size-6 shrink-0 text-primary" aria-hidden />
                  <div className="text-sm">
                    <p className="font-semibold">Interview Invitation</p>
                    <p>{m.interview.date}</p>
                    <p>{m.interview.time}</p>
                    <p>{m.interview.mode}</p>
                  </div>
                </div>
                {m.interview.status === "PENDING" ? (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        void setInterviewStatus(conv.id, m.id, "CONFIRMED").then(() =>
                          toast.success("Interview confirmed"),
                        );
                      }}
                    >
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        void setInterviewStatus(conv.id, m.id, "DECLINED").then(() =>
                          toast("Interview declined"),
                        );
                      }}
                    >
                      Decline
                    </Button>
                  </div>
                ) : (
                  <p className="mt-3 text-sm font-medium text-primary">
                    {m.interview.status === "CONFIRMED"
                      ? "You confirmed this interview"
                      : "Declined"}
                  </p>
                )}
                <p className="mt-2 text-right text-[11px] text-muted-foreground">{m.time}</p>
              </div>
            ) : (
              <div
                className={cn(
                  "max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm",
                  m.from === "me"
                    ? "rounded-br-md bg-bubble-out"
                    : "rounded-bl-md border border-border bg-card",
                )}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
                <p className="mt-1 flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
                  {m.time}
                  {m.from === "me" &&
                    (m.read ? (
                      <CheckCheck className="size-3.5 text-primary" aria-label="Read" />
                    ) : (
                      <Check className="size-3.5" aria-label="Sent" />
                    ))}
                </p>
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        onSubmit={submit}
        className="flex shrink-0 items-center gap-2 border-t border-border bg-card px-3 pb-[max(10px,env(safe-area-inset-bottom))] pt-2.5"
      >
        {isSeeker && session?.profile.career_id && (
          <button
            type="button"
            title="Insert your Career ID link"
            aria-label="Share Career ID link"
            onClick={() => {
              const link = `${window.location.origin}/id/${session.profile.career_id}`;
              setText((prev) => (prev.includes(link) ? prev : prev ? `${prev} ${link}` : link));
            }}
            className="grid size-11 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-primary"
          >
            <UserCheck className="size-5" />
          </button>
        )}
        <label className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-input bg-background px-4">
          <span className="sr-only">Message</span>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-hidden"
          />
        </label>
        <button
          type="submit"
          aria-label="Send"
          disabled={!text.trim()}
          className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
        >
          <Send className="size-5" />
        </button>
      </form>
    </div>
  );

  return (
    <>
      {company && (
        <ReportDialog
          targetType="company"
          targetRef={company.id}
          targetLabel={company.name}
          open={reportOpen}
          onOpenChange={setReportOpen}
          hideTrigger
        />
      )}
      {/* Mobile: full-screen thread when one is open */}
      {conv && <div className="lg:hidden">{thread}</div>}
      <div className={cn(conv && "hidden lg:block")}>
        <AppShell wide>
          <div className="lg:hidden">
            <PageHeader title="Messages" back />
          </div>
          <div className="lg:mt-6 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:overflow-hidden lg:rounded-xl lg:border lg:border-border">
            <div className="bg-card lg:border-r lg:border-border">
              <h1 className="hidden px-4 py-4 text-lg font-bold lg:block">Messages</h1>
              {list}
              <p className="px-4 py-4 text-xs text-muted-foreground">
                Conversations open only after a proposal is accepted by both sides.
              </p>
              {conversations.length === 0 && (
                <div className="m-4 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No conversations yet. Messages open once a proposal is accepted.
                </div>
              )}
            </div>
            <div className="hidden lg:block">
              {thread ?? (
                <div className="grid h-full min-h-[60dvh] place-items-center text-sm text-muted-foreground">
                  Select a conversation
                </div>
              )}
            </div>
          </div>
        </AppShell>
      </div>
    </>
  );
}
