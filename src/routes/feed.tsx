import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Award, CheckCircle2, Flag, Plus, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { PageHeader } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/hooks/use-session";
import {
  createFeedPostFn,
  listFeedPostsFn,
  promoteFeedPostToCareerIdFn,
  submitFeedAppealFn,
} from "@/lib/ecosystem-fns";
import type { FeedCategory } from "@/lib/joboka-types";
import { FEED_CATEGORIES } from "@/lib/moderation";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/feed")({
  head: () => ({
    meta: [
      { title: "Career Feed — Joboka" },
      {
        name: "description",
        content:
          "Structured professional achievements, certifications, completed projects and genuine hiring updates on JOBOKA.",
      },
    ],
  }),
  component: CareerFeedPage,
});

const field = "mt-1.5 h-10 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

function CareerFeedPage() {
  const session = useSession();
  const qc = useQueryClient();
  const [filterCat, setFilterCat] = useState<string>("all");
  const [openComposer, setOpenComposer] = useState(false);
  const [category, setCategory] = useState<FeedCategory>("achievement");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [appealPostId, setAppealPostId] = useState<string | null>(null);
  const [appealReason, setAppealReason] = useState("");
  const [appealBusy, setAppealBusy] = useState(false);
  const [composerErr, setComposerErr] = useState("");

  const { data: posts = [], isPending } = useQuery({
    queryKey: ["career-feed"],
    queryFn: () => listFeedPostsFn(),
  });

  const publishMutation = useMutation({
    mutationFn: () =>
      createFeedPostFn({
        data: { category, title: title.trim(), body: body.trim(), link: link.trim() },
      }),
    onSuccess: (res) => {
      if (res.moderation.status === "flagged") {
        toast.warning("Held for moderation review", { description: res.moderation.reason });
      } else {
        toast.success("Published to Career Feed");
      }
      setOpenComposer(false);
      setTitle("");
      setBody("");
      setLink("");
      void qc.invalidateQueries({ queryKey: ["career-feed"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not publish."),
  });

  const promoteMutation = useMutation({
    mutationFn: (postId: string) => promoteFeedPostToCareerIdFn({ data: { postId } }),
    onSuccess: () => {
      toast.success("Added to your Career ID");
      void Promise.all([
        qc.invalidateQueries({ queryKey: ["career-feed"] }),
        qc.invalidateQueries({ queryKey: ["profile-bundle"] }),
      ]);
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not add to Career ID."),
  });

  const visible = posts.filter((p) => filterCat === "all" || p.category === filterCat);

  return (
    <AppShell>
      <PageHeader
        title="Professional Career Feed"
        back
        actions={
          session ? (
            <Button
              size="sm"
              onClick={() => {
                setComposerErr("");
                setOpenComposer(true);
              }}
            >
              <Plus /> Share milestone
            </Button>
          ) : (
            <Button asChild size="sm" variant="outline">
              <Link to="/login">Sign in to share</Link>
            </Button>
          )
        }
      />

      <div className="space-y-4 px-4 pt-3 lg:px-0">
        <p className="rounded-xl border border-border bg-card p-3.5 text-xs text-muted-foreground">
          Strictly career-focused updates: achievements, credentials, completed projects, research
          and genuine hiring news. Off-topic lifestyle posts, commercial spam and fee schemes are
          screened out automatically.
        </p>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={cn(
              "h-9 shrink-0 rounded-lg px-3 text-xs font-medium",
              filterCat === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card",
            )}
          >
            All
          </button>
          {FEED_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilterCat(c.id)}
              className={cn(
                "h-9 shrink-0 rounded-lg px-3 text-xs font-medium",
                filterCat === c.id
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        {isPending && (
          <div className="h-32 animate-pulse rounded-xl border border-border bg-muted/40" />
        )}

        <div className="space-y-3">
          {visible.map((p) => {
            const catMeta = FEED_CATEGORIES.find((c) => c.id === p.category);
            const isOwner = session?.userId === p.authorUserId;
            return (
              <article key={p.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{p.authorName}</p>
                    <p className="text-xs text-muted-foreground">
                      {[p.authorHeadline, p.createdAt].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary">
                    {catMeta?.label ?? p.category}
                  </span>
                </div>

                {p.moderationStatus !== "approved" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-2.5 text-xs">
                    <span className="flex items-center gap-1.5 text-destructive">
                      <ShieldAlert className="size-4" aria-hidden />
                      {p.moderationStatus === "flagged" ? "Under review:" : "Restricted:"}{" "}
                      {p.moderationReason}
                    </span>
                    {isOwner && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => setAppealPostId(p.id)}
                      >
                        <Flag className="size-3" /> Submit appeal
                      </Button>
                    )}
                  </div>
                )}

                <h2 className="mt-3 text-base font-bold">{p.title}</h2>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-foreground/85">
                  {p.body}
                </p>
                {p.link && (
                  <a
                    href={p.link}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-2 inline-block break-all text-xs font-medium text-primary hover:underline"
                  >
                    {p.link}
                  </a>
                )}

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3 text-xs">
                  {p.authorCareerId && (
                    <Link
                      to="/id/$careerId"
                      params={{ careerId: p.authorCareerId }}
                      className="font-medium text-primary hover:underline"
                    >
                      View Career ID ({p.authorCareerId})
                    </Link>
                  )}
                  {isOwner && catMeta?.careerCategory && !p.addedToCareerId && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="ml-auto h-8 text-xs"
                      disabled={promoteMutation.isPending}
                      onClick={() => promoteMutation.mutate(p.id)}
                    >
                      <Award className="size-3.5" /> Add to Career ID
                    </Button>
                  )}
                  {isOwner && p.addedToCareerId && (
                    <span className="ml-auto inline-flex items-center gap-1 font-medium text-primary">
                      <CheckCircle2 className="size-3.5" /> Added to Career ID
                    </span>
                  )}
                </div>
              </article>
            );
          })}

          {!isPending && visible.length === 0 && (
            <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
              <p className="font-semibold">No professional updates in this category yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Share a certification, completed project, milestone, or genuine hiring update.
              </p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={openComposer} onOpenChange={setOpenComposer}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share a professional milestone</DialogTitle>
            <DialogDescription>
              Structured updates strengthen your Career ID. Eligible entries can be synced directly
              to your profile.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              Category
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as FeedCategory)}
                className={field}
              >
                {FEED_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              Title
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                className={field}
                placeholder="Completed AWS Solutions Architect certification"
              />
            </label>
            <label className="block text-sm font-medium">
              Details
              <Textarea
                rows={4}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={1500}
                className="mt-1.5"
                placeholder="Summarize what you built, learned, or achieved."
              />
            </label>
            <label className="block text-sm font-medium">
              Credential / project link (optional, https://)
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                maxLength={300}
                className={field}
                placeholder="https://"
              />
            </label>
            {composerErr && <p className="text-sm text-destructive">{composerErr}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenComposer(false)}>
              Cancel
            </Button>
            <Button
              disabled={publishMutation.isPending}
              onClick={() => {
                const trimmedTitle = title.trim();
                const trimmedBody = body.trim();
                const trimmedLink = link.trim();
                if (trimmedTitle.length < 3) {
                  setComposerErr("Enter a title (at least 3 characters).");
                  return;
                }
                if (trimmedBody.length < 10) {
                  setComposerErr("Write at least 10 characters in details.");
                  return;
                }
                if (trimmedLink && !/^https:\/\/\S+\.\S+$/.test(trimmedLink)) {
                  setComposerErr("Links must start with https://");
                  return;
                }
                setComposerErr("");
                publishMutation.mutate();
              }}
            >
              {publishMutation.isPending ? "Publishing…" : "Publish"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={appealPostId !== null} onOpenChange={(o) => !o && setAppealPostId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Appeal moderation decision</DialogTitle>
            <DialogDescription>
              Explain why this update is genuine career or recruitment content for admin review.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={appealReason}
            onChange={(e) => setAppealReason(e.target.value)}
            maxLength={800}
            placeholder="Describe context or attach verification details."
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setAppealPostId(null)}>
              Cancel
            </Button>
            <Button
              disabled={appealBusy}
              onClick={async () => {
                if (!appealPostId || appealReason.trim().length < 10) {
                  toast.error("Please write at least 10 characters.");
                  return;
                }
                setAppealBusy(true);
                try {
                  await submitFeedAppealFn({
                    data: { postId: appealPostId, reason: appealReason.trim() },
                  });
                  toast.success("Appeal submitted for admin review");
                  setAppealPostId(null);
                  setAppealReason("");
                } catch (e) {
                  toast.error(e instanceof Error ? e.message : "Could not submit appeal.");
                } finally {
                  setAppealBusy(false);
                }
              }}
            >
              {appealBusy ? "Submitting…" : "Submit Appeal"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
