import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Building2,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { PageHeader, VerifiedBadge } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useSession, useSignOut } from "@/hooks/use-session";
import {
  AVAILABILITY,
  CATEGORIES,
  QUALIFICATIONS,
  WORK_MODES,
  completion,
  initials,
  splitList,
  type CategoryId,
} from "@/lib/career";
import { profileBundleQuery, type CareerEntry, type Profile } from "@/lib/career-queries";
import {
  addCareerEntryFn,
  deleteMyAccountFn,
  exportMyDataFn,
  mutateCareerEntryFn,
  updateProfileFn,
  verifyProfileNowFn,
} from "@/lib/career-fns";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My Career ID — Joboka" },
      { name: "description", content: "Your permanent professional identity on Joboka." },
      { property: "og:title", content: "My Career ID — Joboka" },
      { property: "og:description", content: "Your permanent professional identity on Joboka." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(profileBundleQuery());
  },
  errorComponent: () => (
    <div className="p-6 text-sm">Your Career ID could not be loaded. Please refresh the page.</div>
  ),
  notFoundComponent: () => <div className="p-6 text-sm">Career ID not found.</div>,
  component: ProfilePage,
});

const field = "mt-1.5 h-11 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

function ProfilePage() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const session = useSession();
  const signOut = useSignOut();
  const { data: bundle } = useSuspenseQuery(profileBundleQuery());
  const { profile, entries } = bundle;
  const isEmployerOnly = profile.account_type === "employer";
  const [editing, setEditing] = useState(false);
  const [autopilotOpen, setAutopilotOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");
  const [adding, setAdding] = useState<CategoryId | null>(null);
  const done = completion(profile, entries);
  const shareUrl =
    typeof window === "undefined" ? "" : `${window.location.origin}/id/${profile.career_id}`;

  const refresh = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ["profile-bundle"] }),
      qc.invalidateQueries({ queryKey: ["session"] }),
    ]);

  const patch = useMutation({
    mutationFn: async (values: Partial<Profile>) => {
      await updateProfileFn({
        data: {
          ...(values.full_name !== undefined ? { full_name: values.full_name } : {}),
          ...(values.headline !== undefined ? { headline: values.headline } : {}),
          ...(values.city !== undefined ? { city: values.city } : {}),
          ...(values.bio !== undefined ? { bio: values.bio } : {}),
          ...(values.qualification !== undefined ? { qualification: values.qualification } : {}),
          ...(values.experience_years !== undefined
            ? { experience_years: values.experience_years }
            : {}),
          ...(values.skills !== undefined ? { skills: values.skills } : {}),
          ...(values.languages !== undefined ? { languages: values.languages } : {}),
          ...(values.expected_salary !== undefined
            ? { expected_salary: values.expected_salary }
            : {}),
          ...(values.preferred_cities !== undefined
            ? { preferred_cities: values.preferred_cities }
            : {}),
          ...(values.preferred_industries !== undefined
            ? { preferred_industries: values.preferred_industries }
            : {}),
          ...(values.work_modes !== undefined
            ? { work_modes: values.work_modes as Array<"On-site" | "Hybrid" | "Remote"> }
            : {}),
          ...(values.account_type !== undefined
            ? { account_type: values.account_type as "seeker" | "employer" | "both" }
            : {}),
          ...(values.availability_mode !== undefined
            ? {
                availability_mode: values.availability_mode as
                  "active" | "open" | "private" | "not_interested",
              }
            : {}),
          ...(values.is_public !== undefined ? { is_public: values.is_public } : {}),
          ...(values.privacy_show_photo !== undefined
            ? { privacy_show_photo: values.privacy_show_photo }
            : {}),
          ...(values.privacy_show_salary !== undefined
            ? { privacy_show_salary: values.privacy_show_salary }
            : {}),
          ...(values.privacy_show_email !== undefined
            ? { privacy_show_email: values.privacy_show_email }
            : {}),
          ...(values.autopilot_enabled !== undefined
            ? { autopilot_enabled: values.autopilot_enabled }
            : {}),
          ...(values.autopilot_notifications !== undefined
            ? { autopilot_notifications: values.autopilot_notifications }
            : {}),
          ...(values.desired_role !== undefined ? { desired_role: values.desired_role } : {}),
          ...(values.company_characteristics !== undefined
            ? { company_characteristics: values.company_characteristics }
            : {}),
          ...(values.career_goals !== undefined ? { career_goals: values.career_goals } : {}),
          ...(values.required_benefits !== undefined
            ? { required_benefits: values.required_benefits }
            : {}),
          ...(values.min_acceptable_salary !== undefined
            ? { min_acceptable_salary: values.min_acceptable_salary }
            : {}),
          ...(values.excluded_employers !== undefined
            ? { excluded_employers: values.excluded_employers }
            : {}),
          ...(values.notify_proposals !== undefined
            ? { notify_proposals: values.notify_proposals }
            : {}),
          ...(values.notify_messages !== undefined
            ? { notify_messages: values.notify_messages }
            : {}),
        },
      });
    },
    onMutate: async (values: Partial<Profile>) => {
      await Promise.all([
        qc.cancelQueries({ queryKey: ["profile-bundle"] }),
        qc.cancelQueries({ queryKey: ["session"] }),
      ]);
      const prevBundle = qc.getQueryData<typeof bundle>(["profile-bundle"]);
      const prevSession = qc.getQueryData<{ profile: Profile } | null>(["session"]);
      qc.setQueryData<typeof bundle>(["profile-bundle"], (old) =>
        old ? { ...old, profile: { ...old.profile, ...values } } : old,
      );
      qc.setQueryData<{ profile: Profile } | null>(["session"], (old) =>
        old ? { ...old, profile: { ...old.profile, ...values } } : old,
      );
      return { prevBundle, prevSession };
    },
    onSuccess: () => void refresh(),
    onError: (_err, _vars, ctx) => {
      if (ctx?.prevBundle) {
        qc.setQueryData(["profile-bundle"], ctx.prevBundle);
      }
      if (ctx?.prevSession !== undefined) {
        qc.setQueryData(["session"], ctx.prevSession);
      }
      toast.error("Could not save. Please try again.");
    },
  });
  const addEntry = useMutation({
    mutationFn: async (input: {
      category: CategoryId;
      title: string;
      organization: string;
      period: string;
      description: string;
      link: string;
    }) => await addCareerEntryFn({ data: input }),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: ["profile-bundle"] });
      const prevBundle = qc.getQueryData<typeof bundle>(["profile-bundle"]);
      const optId = `opt-${Date.now()}`;
      const optimisticEntry: CareerEntry = {
        id: optId,
        user_id: userId,
        category: input.category,
        title: input.title,
        organization: input.organization,
        period: input.period,
        description: input.description,
        link: input.link,
        verification_status: "self_declared",
        verified_at: null,
        created_at: new Date().toISOString(),
      };
      qc.setQueryData<typeof bundle>(["profile-bundle"], (old) =>
        old ? { ...old, entries: [optimisticEntry, ...old.entries] } : old,
      );
      setAdding(null);
      toast.success("Added to your Career ID");
      return { prevBundle, optId };
    },
    onSuccess: (created, _vars, ctx) => {
      if (created && ctx?.optId) {
        qc.setQueryData<typeof bundle>(["profile-bundle"], (old) =>
          old
            ? {
                ...old,
                entries: old.entries.map((e) => (e.id === ctx.optId ? created : e)),
              }
            : old,
        );
      } else {
        void qc.invalidateQueries({ queryKey: ["profile-bundle"] });
      }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prevBundle) {
        qc.setQueryData(["profile-bundle"], ctx.prevBundle);
      }
      toast.error("Could not save entry. Please try again.");
    },
  });
  const entryAction = useMutation({
    mutationFn: async (a: { id: string; op: "delete" | "request" | "cancel" }) => {
      if (a.id.startsWith("opt-")) return;
      await mutateCareerEntryFn({ data: a });
    },
    onMutate: async (a) => {
      await qc.cancelQueries({ queryKey: ["profile-bundle"] });
      const prevBundle = qc.getQueryData<typeof bundle>(["profile-bundle"]);
      qc.setQueryData<typeof bundle>(["profile-bundle"], (old) => {
        if (!old) return old;
        if (a.op === "delete") {
          return { ...old, entries: old.entries.filter((e) => e.id !== a.id) };
        }
        const nextStatus = a.op === "request" ? "pending" : "self_declared";
        return {
          ...old,
          entries: old.entries.map((e) =>
            e.id === a.id ? { ...e, verification_status: nextStatus } : e,
          ),
        };
      });
      if (a.op === "request") {
        toast.success("Verification requested", {
          description: "A JOBOKA reviewer will check this entry.",
        });
      }
      return { prevBundle };
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["profile-bundle"] });
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prevBundle) {
        qc.setQueryData(["profile-bundle"], ctx.prevBundle);
      }
      toast.error("That did not work. Please try again.");
    },
  });
  const verifyNow = useMutation({
    mutationFn: () => verifyProfileNowFn(),
    onMutate: async () => {
      await Promise.all([
        qc.cancelQueries({ queryKey: ["profile-bundle"] }),
        qc.cancelQueries({ queryKey: ["session"] }),
      ]);
      const prevBundle = qc.getQueryData<typeof bundle>(["profile-bundle"]);
      const prevSession = qc.getQueryData<{ profile: Profile } | null>(["session"]);
      const nowIso = new Date().toISOString();
      qc.setQueryData<typeof bundle>(["profile-bundle"], (old) =>
        old
          ? {
              ...old,
              profile: {
                ...old.profile,
                profile_verification_status: "verified",
                profile_verified_at: nowIso,
              },
            }
          : old,
      );
      qc.setQueryData<{ profile: Profile } | null>(["session"], (old) =>
        old
          ? {
              ...old,
              profile: {
                ...old.profile,
                profile_verification_status: "verified",
                profile_verified_at: nowIso,
              },
            }
          : old,
      );
      toast.success("Career ID verified");
      return { prevBundle, prevSession };
    },
    onSuccess: () => void refresh(),
    onError: (err, _vars, ctx) => {
      if (ctx?.prevBundle) {
        qc.setQueryData(["profile-bundle"], ctx.prevBundle);
      }
      if (ctx?.prevSession !== undefined) {
        qc.setQueryData(["session"], ctx.prevSession);
      }
      toast.error(err instanceof Error ? err.message : "Could not verify profile yet.");
    },
  });

  const copy = (text: string, what: string) => {
    void navigator.clipboard?.writeText(text);
    toast(`${what} copied`);
  };

  return (
    <AppShell>
      <PageHeader
        title={isEmployerOnly ? "Employer Account" : "My Career ID"}
        back
        actions={
          <button
            type="button"
            aria-label="Edit details"
            onClick={() => setEditing(true)}
            className="grid size-11 place-items-center rounded-lg hover:bg-muted"
          >
            <Pencil className="size-5" />
          </button>
        }
      />
      <div className="px-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 lg:px-0">
        <section className="space-y-4 pt-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-4">
              {session?.imageUrl || profile.avatar_url ? (
                <img
                  src={profile.avatar_url || session?.imageUrl}
                  alt={profile.full_name || "Profile photo"}
                  className="size-16 shrink-0 rounded-full border border-border object-cover"
                />
              ) : (
                <span
                  className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary font-display text-xl font-bold text-primary"
                  aria-hidden
                >
                  {initials(profile.full_name)}
                </span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-xl font-bold">
                    {profile.full_name || "Add your name"}
                  </h2>
                  {!isEmployerOnly && profile.profile_verification_status === "verified" && (
                    <VerifiedBadge />
                  )}
                </div>
                <p className="truncate text-muted-foreground">
                  {profile.headline ||
                    (isEmployerOnly ? "Employer / Hiring Manager" : "Add a professional headline")}
                </p>
              </div>
            </div>
            {isEmployerOnly ? (
              <div className="mt-4 rounded-lg bg-secondary/60 px-3 py-2.5">
                <span className="block text-xs text-muted-foreground">Account type</span>
                <span className="text-sm font-semibold text-primary">Direct Employer</span>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your public company info and vacancies are managed in Employer Hub.
                </p>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => copy(profile.career_id, "Career ID")}
                  className="mt-4 flex w-full items-center justify-between rounded-lg bg-secondary px-3 py-2 text-left"
                >
                  <span>
                    <span className="block text-xs text-muted-foreground">JOBOKA Career ID</span>
                    <span className="font-display text-lg font-bold tracking-wide text-primary">
                      {profile.career_id}
                    </span>
                  </span>
                  <Copy className="size-4 text-primary" aria-hidden />
                </button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Permanent. It stays yours whether or not you are looking for work.
                </p>
              </>
            )}
          </div>

          {!isEmployerOnly && (
            <>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex justify-between text-sm font-semibold">
                  <span>Profile completion</span>
                  <span>{done.percent}%</span>
                </div>
                <Progress
                  value={done.percent}
                  className="mt-3 h-2 bg-secondary [&>div]:bg-primary"
                />
                {done.missing[0] && (
                  <p className="mt-3 text-sm text-muted-foreground">Next: {done.missing[0]}</p>
                )}
                <div className="mt-4 border-t border-border pt-3">
                  {profile.profile_verification_status === "verified" ? (
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <VerifiedBadge />
                      <span>Profile verified</span>
                    </div>
                  ) : done.percent >= 75 ? (
                    <div className="space-y-2">
                      <p className="text-xs text-muted-foreground">
                        Your profile is {done.percent}% complete — ready for Career ID verification.
                      </p>
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={verifyNow.isPending}
                        onClick={() => verifyNow.mutate()}
                      >
                        <ShieldCheck />
                        {verifyNow.isPending ? "Verifying…" : "Verify Now"}
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Complete at least 75% of your Career ID to unlock Verify Now (
                      {75 - done.percent}% more).
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <label className="block text-sm font-semibold">
                  Career availability
                  <select
                    value={profile.availability_mode}
                    onChange={(e) => patch.mutate({ availability_mode: e.target.value })}
                    className={field}
                  >
                    {AVAILABILITY.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </label>
                <p className="mt-2 text-xs text-muted-foreground">
                  {AVAILABILITY.find((a) => a.id === profile.availability_mode)?.hint}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="share" className="text-sm font-semibold">
                    Shareable profile link
                  </label>
                  <Switch
                    id="share"
                    checked={profile.is_public}
                    onCheckedChange={(v) => patch.mutate({ is_public: v })}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {profile.is_public
                    ? "Anyone with the link can see your name, headline, skills and career entries. Salary expectations, preferences and contact details are never shown."
                    : "Off. Your Career ID is private."}
                </p>
                {profile.is_public && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => copy(shareUrl, "Link")}>
                      <Copy /> Copy link
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link to="/id/$careerId" params={{ careerId: profile.career_id }}>
                        <ExternalLink /> View &amp; download résumé
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Sparkles className="size-4 text-primary" aria-hidden />
                    Career Autopilot
                  </span>
                  <Switch
                    aria-label="Enable Career Autopilot"
                    checked={profile.autopilot_enabled}
                    onCheckedChange={(v) => patch.mutate({ autopilot_enabled: v })}
                  />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Privately scans openings matching your target role, pay floor and exclusions.
                  Never auto-applies without your approval.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => setAutopilotOpen(true)}
                >
                  Configure Autopilot preferences
                </Button>
              </div>
            </>
          )}

          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Account role &amp; workspace</h2>
            <p className="text-xs text-muted-foreground">
              Switch between Job Seeker, Employer, or Both anytime. Navigation and workspace tools
              update immediately.
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ["seeker", "Job Seeker"],
                  ["employer", "Employer"],
                  ["both", "Both"],
                ] as const
              ).map(([roleId, label]) => {
                const active = profile.account_type === roleId;
                return (
                  <button
                    key={roleId}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (active) return;
                      patch.mutate(
                        { account_type: roleId },
                        {
                          onSuccess: () => {
                            toast.success(`Switched to ${label} mode`);
                            void qc.invalidateQueries({ queryKey: ["employer-workspace"] });
                          },
                        },
                      );
                    }}
                    className={
                      active
                        ? "h-10 rounded-lg border border-primary bg-secondary text-xs font-semibold text-primary"
                        : "h-10 rounded-lg border border-border bg-background text-xs font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-4">
            <h2 className="text-sm font-semibold">Privacy &amp; notifications</h2>
            {[
              ...(!isEmployerOnly
                ? [
                    [
                      "privacy_show_photo",
                      "Show photo on shared Career ID",
                      profile.privacy_show_photo,
                    ],
                    [
                      "privacy_show_salary",
                      "Show expected salary on shared ID",
                      profile.privacy_show_salary,
                    ],
                    [
                      "privacy_show_email",
                      "Show email on shared Career ID",
                      profile.privacy_show_email,
                    ],
                  ]
                : []),
              ["notify_proposals", "Proposal notifications", profile.notify_proposals],
              ["notify_messages", "Message notifications", profile.notify_messages],
            ].map(([key, label, val]) => (
              <div key={String(key)} className="flex items-center justify-between gap-2 text-xs">
                <span>{label}</span>
                <Switch
                  checked={Boolean(val)}
                  onCheckedChange={(checked) =>
                    patch.mutate({ [key as string]: checked } as Partial<Profile>)
                  }
                />
              </div>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={async () => {
                  const data = await exportMyDataFn();
                  const blob = new Blob([JSON.stringify(data, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `joboka-${profile.career_id}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success("Personal data exported");
                }}
              >
                <Download /> Export JSON
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                Delete data
              </Button>
            </div>
          </div>
        </section>

        <div className="mt-4 space-y-4 lg:mt-3">
          {isEmployerOnly ? (
            <>
              <section className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold">Employer Hub &amp; Company Passports</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Publish transparent vacancies, verify your company identity, and shortlist
                      candidates directly.
                    </p>
                  </div>
                  <Building2 className="size-6 shrink-0 text-primary" aria-hidden />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link to="/employer">Open Employer Hub</Link>
                  </Button>
                  <Button asChild size="sm" variant="outline">
                    <Link to="/founding">Founding Employer Programme</Link>
                  </Button>
                </div>
              </section>
              <section className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">Account role &amp; contact details</h2>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                    <Pencil /> Switch role / Edit
                  </Button>
                </div>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Using JOBOKA as</dt>
                    <dd className="font-medium capitalize">{profile.account_type}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">City</dt>
                    <dd className="font-medium">{profile.city || "—"}</dd>
                  </div>
                </dl>
                {profile.bio && (
                  <p className="mt-3 text-sm leading-relaxed text-foreground/85">{profile.bio}</p>
                )}
              </section>
            </>
          ) : (
            <>
              <section className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">Professional details</h2>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
                    <Pencil /> Edit
                  </Button>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                  {profile.bio || "Add a short professional summary."}
                </p>
                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {[
                    ["City", profile.city],
                    ["Highest qualification", profile.qualification],
                    [
                      "Experience",
                      `${profile.experience_years} year${profile.experience_years === 1 ? "" : "s"}`,
                    ],
                    ["Languages", profile.languages.join(", ")],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium">{v || "—"}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-3 flex flex-wrap gap-2">
                  {profile.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                  Skills and details here are self-declared. Private to you: expected salary{" "}
                  {profile.expected_salary
                    ? `₹${profile.expected_salary.toLocaleString("en-IN")} / month`
                    : "not set"}
                  , preferred cities, work modes and industries.
                </p>
              </section>

              {CATEGORIES.map((c) => {
                const list = entries.filter((e) => e.category === c.id);
                return (
                  <section key={c.id} className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold">{c.label}</h2>
                      <Button variant="ghost" size="sm" onClick={() => setAdding(c.id)}>
                        <Plus /> Add
                      </Button>
                    </div>
                    {list.length === 0 && (
                      <p className="mt-1 text-sm text-muted-foreground">Nothing added yet.</p>
                    )}
                    <ul className="divide-y divide-border">
                      {list.map((e) => (
                        <EntryRow
                          key={e.id}
                          e={e}
                          busy={entryAction.isPending}
                          onAction={(op) => entryAction.mutate({ id: e.id, op })}
                        />
                      ))}
                    </ul>
                  </section>
                );
              })}
            </>
          )}

          <section className="rounded-xl border border-border bg-card p-2 text-sm font-medium">
            <button
              type="button"
              onClick={() => void signOut()}
              className="flex h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-muted"
            >
              <LogOut className="size-5" aria-hidden />
              Sign out{" "}
              <span className="ml-auto truncate text-xs font-normal text-muted-foreground">
                {session?.email}
              </span>
            </button>
          </section>
          <p className="pb-4 text-xs text-muted-foreground">
            Account sign-in photo syncs automatically from Clerk. Document &amp; PDF file uploads
            remain pending external blob storage configuration.
          </p>
        </div>
      </div>

      <Sheet open={editing} onOpenChange={setEditing}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{isEmployerOnly ? "Edit Employer Account" : "Edit Career ID"}</SheetTitle>
            <SheetDescription>Details you enter are shown as self-declared.</SheetDescription>
          </SheetHeader>
          {editing && (
            <DetailsForm
              profile={profile}
              saving={false}
              onSave={(v) => {
                setEditing(false);
                toast.success("Career ID updated");
                patch.mutate(v);
              }}
            />
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={adding !== null} onOpenChange={(o) => !o && setAdding(null)}>
        <DialogContent className="max-w-lg">
          {adding && (
            <EntryForm
              category={adding}
              onAdd={(values) => addEntry.mutate({ category: adding, ...values })}
            />
          )}
        </DialogContent>
      </Dialog>

      <Sheet open={autopilotOpen} onOpenChange={setAutopilotOpen}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Career Autopilot Preferences</SheetTitle>
            <SheetDescription>
              Private matching criteria. Excluded employers never see your profile in Autopilot.
            </SheetDescription>
          </SheetHeader>
          {autopilotOpen && (
            <AutopilotForm
              profile={profile}
              saving={false}
              onSave={(v) => {
                setAutopilotOpen(false);
                toast.success("Career Autopilot updated");
                patch.mutate(v);
              }}
            />
          )}
        </SheetContent>
      </Sheet>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete personal career data</DialogTitle>
            <DialogDescription>
              This permanently deletes your Career ID profile, entries and saved jobs from
              PostgreSQL. Type DELETE to confirm.
            </DialogDescription>
          </DialogHeader>
          <input
            value={confirmDelete}
            onChange={(e) => setConfirmDelete(e.target.value)}
            placeholder="DELETE"
            className={field}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={confirmDelete !== "DELETE"}
              onClick={async () => {
                await deleteMyAccountFn({ data: { confirmText: "DELETE" } });
                setDeleteOpen(false);
                await signOut();
              }}
            >
              Confirm deletion
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function EntryRow({
  e,
  busy,
  onAction,
}: {
  e: CareerEntry;
  busy: boolean;
  onAction: (op: "delete" | "request" | "cancel") => void;
}) {
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{e.title}</p>
          <p className="text-sm text-muted-foreground">
            {[e.organization, e.period].filter(Boolean).join(" · ")}
          </p>
          {e.description && <p className="mt-1 text-sm text-foreground/85">{e.description}</p>}
          {e.link && (
            <a
              href={e.link}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-1 inline-block break-all text-sm font-medium text-primary"
            >
              {e.link}
            </a>
          )}
        </div>
      </div>
      <div className="mt-1 flex gap-1">
        <Button
          variant="ghost"
          size="sm"
          disabled={busy}
          aria-label={`Delete ${e.title}`}
          onClick={() => onAction("delete")}
        >
          <Trash2 /> Delete
        </Button>
      </div>
    </li>
  );
}

function DetailsForm({
  profile,
  saving,
  onSave,
}: {
  profile: Profile;
  saving: boolean;
  onSave: (v: Partial<Profile>) => void;
}) {
  const [f, setF] = useState({
    full_name: profile.full_name,
    headline: profile.headline,
    city: profile.city,
    bio: profile.bio,
    qualification: profile.qualification,
    experience_years: String(profile.experience_years),
    skills: profile.skills.join(", "),
    languages: profile.languages.join(", "),
    expected_salary: profile.expected_salary ? String(profile.expected_salary) : "",
    preferred_cities: profile.preferred_cities.join(", "),
    preferred_industries: profile.preferred_industries.join(", "),
    work_modes: profile.work_modes,
    account_type: profile.account_type,
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const text = (
    label: string,
    k:
      | "full_name"
      | "headline"
      | "city"
      | "skills"
      | "languages"
      | "preferred_cities"
      | "preferred_industries",
    max: number,
    hint?: string,
  ) => (
    <label className="block text-sm font-medium">
      {label}
      <input value={f[k]} onChange={set(k)} maxLength={max} className={field} />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.full_name.trim().length < 2) return setErr("Enter your full name.");
    const years = Number(f.experience_years || 0);
    const salary = f.expected_salary ? Number(f.expected_salary) : null;
    if (!Number.isInteger(years) || years < 0 || years > 60)
      return setErr("Enter experience between 0 and 60 years.");
    if (salary !== null && (!Number.isFinite(salary) || salary > 100000000))
      return setErr("Enter a valid monthly salary.");
    setErr("");
    onSave({
      full_name: f.full_name.trim(),
      headline: f.headline.trim(),
      city: f.city.trim(),
      bio: f.bio.trim(),
      qualification: f.qualification,
      experience_years: years,
      skills: splitList(f.skills),
      languages: splitList(f.languages),
      expected_salary: salary,
      preferred_cities: splitList(f.preferred_cities),
      preferred_industries: splitList(f.preferred_industries),
      work_modes: f.work_modes,
      account_type: f.account_type,
    });
  };
  return (
    <form onSubmit={submit} className="space-y-3 px-4 pb-6">
      {text("Full name", "full_name", 120)}
      {text("Professional headline", "headline", 160)}
      {text("City", "city", 80)}
      <label className="block text-sm font-medium">
        Professional summary
        <Textarea
          value={f.bio}
          onChange={set("bio")}
          rows={4}
          maxLength={1500}
          className="mt-1.5"
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Highest qualification
          <select value={f.qualification} onChange={set("qualification")} className={field}>
            <option value="">Select</option>
            {QUALIFICATIONS.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Experience (years)
          <input
            inputMode="numeric"
            value={f.experience_years}
            onChange={(e) =>
              setF((p) => ({ ...p, experience_years: e.target.value.replace(/\D/g, "") }))
            }
            className={field}
          />
        </label>
      </div>
      {text("Skills", "skills", 600, "Separate with commas.")}
      {text("Languages", "languages", 300, "Separate with commas.")}
      <fieldset className="space-y-3 rounded-xl border border-border p-3">
        <legend className="px-1 text-sm font-semibold">Private career preferences</legend>
        <p className="text-xs text-muted-foreground">
          Used only to explain your matches. Never shown on your shared Career ID.
        </p>
        <label className="block text-sm font-medium">
          Expected salary (₹ / month)
          <input
            inputMode="numeric"
            value={f.expected_salary}
            onChange={(e) =>
              setF((p) => ({ ...p, expected_salary: e.target.value.replace(/\D/g, "") }))
            }
            className={field}
          />
        </label>
        {text("Preferred cities", "preferred_cities", 300, "Separate with commas.")}
        {text("Preferred industries", "preferred_industries", 300, "Separate with commas.")}
        <div className="text-sm font-medium">
          Work mode
          <div className="mt-1.5 flex flex-wrap gap-4 font-normal">
            {WORK_MODES.map((m) => (
              <label key={m} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--primary)]"
                  checked={f.work_modes.includes(m)}
                  onChange={(e) =>
                    setF((p) => ({
                      ...p,
                      work_modes: e.target.checked
                        ? [...p.work_modes, m]
                        : p.work_modes.filter((x) => x !== m),
                    }))
                  }
                />
                {m}
              </label>
            ))}
          </div>
        </div>
      </fieldset>
      <label className="block text-sm font-medium">
        I use JOBOKA as
        <select value={f.account_type} onChange={set("account_type")} className={field}>
          <option value="seeker">A professional</option>
          <option value="employer">An employer</option>
          <option value="both">Both</option>
        </select>
      </label>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={saving}>
        {saving ? "Saving…" : "Save"}
      </Button>
    </form>
  );
}

function AutopilotForm({
  profile,
  saving,
  onSave,
}: {
  profile: Profile;
  saving: boolean;
  onSave: (v: Partial<Profile>) => void;
}) {
  const [desiredRole, setDesiredRole] = useState(profile.desired_role);
  const [minPay, setMinPay] = useState(
    profile.min_acceptable_salary ? String(profile.min_acceptable_salary) : "",
  );
  const [traits, setTraits] = useState(profile.company_characteristics.join(", "));
  const [benefits, setBenefits] = useState(profile.required_benefits.join(", "));
  const [goals, setGoals] = useState(profile.career_goals);
  const [excluded, setExcluded] = useState(profile.excluded_employers.join(", "));
  const [notify, setNotify] = useState(profile.autopilot_notifications);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      desired_role: desiredRole.trim(),
      min_acceptable_salary: minPay ? Number(minPay) : null,
      company_characteristics: splitList(traits),
      required_benefits: splitList(benefits),
      career_goals: goals.trim(),
      excluded_employers: splitList(excluded),
      autopilot_notifications: notify,
      autopilot_enabled: true,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3 px-4 pb-6">
      <label className="block text-sm font-medium">
        Desired job position
        <input
          value={desiredRole}
          onChange={(e) => setDesiredRole(e.target.value)}
          maxLength={120}
          className={field}
          placeholder="e.g. Product Manager, Senior Accountant"
        />
      </label>
      <label className="block text-sm font-medium">
        Minimum acceptable monthly salary (₹)
        <input
          inputMode="numeric"
          value={minPay}
          onChange={(e) => setMinPay(e.target.value.replace(/\D/g, ""))}
          className={field}
          placeholder="35000"
        />
      </label>
      <label className="block text-sm font-medium">
        Desired company characteristics
        <input
          value={traits}
          onChange={(e) => setTraits(e.target.value)}
          className={field}
          placeholder="Verified, Product-led, Remote-friendly"
        />
      </label>
      <label className="block text-sm font-medium">
        Required employment benefits
        <input
          value={benefits}
          onChange={(e) => setBenefits(e.target.value)}
          className={field}
          placeholder="Health insurance, Flexible hours, PF"
        />
      </label>
      <label className="block text-sm font-medium">
        Career advancement goals
        <Textarea
          value={goals}
          onChange={(e) => setGoals(e.target.value)}
          rows={3}
          maxLength={600}
          className="mt-1.5"
          placeholder="Move into team leadership or fintech engineering."
        />
      </label>
      <label className="block text-sm font-medium">
        Exclude current or specific employers
        <input
          value={excluded}
          onChange={(e) => setExcluded(e.target.value)}
          className={field}
          placeholder="Comma-separated company names"
        />
      </label>
      <label className="flex items-center justify-between gap-2 pt-1 text-sm">
        <span>Receive Autopilot notifications</span>
        <Switch checked={notify} onCheckedChange={setNotify} />
      </label>
      <Button type="submit" size="lg" className="w-full" disabled={saving}>
        {saving ? "Saving…" : "Save Autopilot preferences"}
      </Button>
    </form>
  );
}

function EntryForm({
  category,
  onAdd,
}: {
  category: CategoryId;
  onAdd: (input: {
    title: string;
    organization: string;
    period: string;
    description: string;
    link: string;
  }) => void;
}) {
  const label = CATEGORIES.find((c) => c.id === category)?.label ?? "Entry";
  const [f, setF] = useState({
    title: "",
    organization: "",
    period: "",
    description: "",
    link: "",
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((p) => ({ ...p, [k]: e.target.value }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr("Add a title.");
    const link = f.link.trim();
    if (link && !/^https:\/\/\S+\.\S+$/.test(link)) return setErr("Links must start with https://");
    onAdd({
      title: f.title.trim(),
      organization: f.organization.trim(),
      period: f.period.trim(),
      description: f.description.trim(),
      link,
    });
  };
  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-3">
      <DialogHeader>
        <DialogTitle>Add to {label.toLowerCase()}</DialogTitle>
        <DialogDescription>
          Saved as self-declared. You can request verification afterwards.
        </DialogDescription>
      </DialogHeader>
      <label className="block text-sm font-medium">
        Title
        <input
          value={f.title}
          onChange={set("title")}
          maxLength={160}
          className={field}
          placeholder={
            category === "education"
              ? "BBA, Marketing"
              : category === "experience"
                ? "Marketing Associate"
                : ""
          }
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Organisation
          <input
            value={f.organization}
            onChange={set("organization")}
            maxLength={160}
            className={field}
          />
        </label>
        <label className="block text-sm font-medium">
          Period
          <input
            value={f.period}
            onChange={set("period")}
            maxLength={60}
            className={field}
            placeholder="2022 – present"
          />
        </label>
      </div>
      <label className="block text-sm font-medium">
        Description
        <Textarea
          value={f.description}
          onChange={set("description")}
          rows={3}
          maxLength={1000}
          className="mt-1.5"
        />
      </label>
      <label className="block text-sm font-medium">
        Link (optional)
        <input
          value={f.link}
          onChange={set("link")}
          maxLength={300}
          className={field}
          placeholder="https://"
        />
      </label>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <DialogFooter>
        <Button type="submit">Add</Button>
      </DialogFooter>
    </form>
  );
}
