import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Copy, ExternalLink, LogOut, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/joboka/AppShell";
import { PageHeader, VerifiedBadge } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useSession, useSignOut } from "@/hooks/use-session";
import { AVAILABILITY, CATEGORIES, QUALIFICATIONS, VERIFICATION_LABEL, WORK_MODES, completion, initials, splitList, type CategoryId } from "@/lib/career";
import { entriesQuery, profileQuery, type CareerEntry, type Profile } from "@/lib/career-queries";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "My Career ID — Joboka" }, { name: "description", content: "Your permanent professional identity on Joboka." }, { property: "og:title", content: "My Career ID — Joboka" }, { property: "og:description", content: "Your permanent professional identity on Joboka." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  loader: async ({ context }) => {
    await Promise.all([context.queryClient.ensureQueryData(profileQuery(context.userId)), context.queryClient.ensureQueryData(entriesQuery(context.userId))]);
  },
  errorComponent: () => <div className="p-6 text-sm">Your Career ID could not be loaded. Please refresh the page.</div>,
  notFoundComponent: () => <div className="p-6 text-sm">Career ID not found.</div>,
  component: ProfilePage,
});

const field = "mt-1.5 h-11 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

function StatusBadge({ status }: { status: string }) {
  if (status === "verified") return <VerifiedBadge />;
  return <span className="inline-flex rounded-md border border-border px-1.5 py-0.5 text-xs text-muted-foreground">{VERIFICATION_LABEL[status] ?? status}</span>;
}

function ProfilePage() {
  const { userId } = Route.useRouteContext();
  const qc = useQueryClient();
  const session = useSession();
  const signOut = useSignOut();
  const { data: profile } = useSuspenseQuery(profileQuery(userId));
  const { data: entries } = useSuspenseQuery(entriesQuery(userId));
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState<CategoryId | null>(null);
  const done = completion(profile, entries);
  const shareUrl = typeof window === "undefined" ? "" : `${window.location.origin}/id/${profile.career_id}`;

  const refresh = () => Promise.all([qc.invalidateQueries({ queryKey: ["profile", userId] }), qc.invalidateQueries({ queryKey: ["entries", userId] }), qc.invalidateQueries({ queryKey: ["session"] })]);

  const patch = useMutation({
    mutationFn: async (values: Partial<Profile>) => {
      const { error } = await supabase.from("profiles").update(values).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => void refresh(),
    onError: () => toast.error("Could not save. Please try again."),
  });
  const entryAction = useMutation({
    mutationFn: async (a: { id: string; op: "delete" | "request" | "cancel" }) => {
      const q = a.op === "delete"
        ? supabase.from("career_entries").delete().eq("id", a.id)
        : supabase.from("career_entries").update({ verification_status: a.op === "request" ? "pending" : "self_declared" }).eq("id", a.id);
      const { error } = await q;
      if (error) throw error;
    },
    onSuccess: (_d, a) => { void refresh(); if (a.op === "request") toast.success("Verification requested", { description: "A JOBOKA reviewer will check this entry." }); },
    onError: () => toast.error("That did not work. Please try again."),
  });

  const copy = (text: string, what: string) => { void navigator.clipboard?.writeText(text); toast(`${what} copied`); };

  return (
    <AppShell>
      <PageHeader title="My Career ID" back actions={<button type="button" aria-label="Edit details" onClick={() => setEditing(true)} className="grid size-11 place-items-center rounded-lg hover:bg-muted"><Pencil className="size-5" /></button>} />
      <div className="px-4 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-8 lg:px-0">
        <section className="space-y-4 pt-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-4">
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-secondary font-display text-xl font-bold text-primary" aria-hidden>{initials(profile.full_name)}</span>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold">{profile.full_name || "Add your name"}</h2>
                <p className="truncate text-muted-foreground">{profile.headline || "Add a professional headline"}</p>
              </div>
            </div>
            <button type="button" onClick={() => copy(profile.career_id, "Career ID")} className="mt-4 flex w-full items-center justify-between rounded-lg bg-secondary px-3 py-2 text-left">
              <span><span className="block text-xs text-muted-foreground">JOBOKA Career ID</span><span className="font-display text-lg font-bold tracking-wide text-primary">{profile.career_id}</span></span>
              <Copy className="size-4 text-primary" aria-hidden />
            </button>
            <p className="mt-2 text-xs text-muted-foreground">Permanent. It stays yours whether or not you are looking for work.</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex justify-between text-sm font-semibold"><span>Profile completion</span><span>{done.percent}%</span></div>
            <Progress value={done.percent} className="mt-3 h-2 bg-secondary [&>div]:bg-primary" />
            {done.missing[0] && <p className="mt-3 text-sm text-muted-foreground">Next: {done.missing[0]}</p>}
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <label className="block text-sm font-semibold">Career availability
              <select value={profile.availability_mode} onChange={(e) => patch.mutate({ availability_mode: e.target.value })} className={field}>
                {AVAILABILITY.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
              </select>
            </label>
            <p className="mt-2 text-xs text-muted-foreground">{AVAILABILITY.find((a) => a.id === profile.availability_mode)?.hint}</p>
          </div>

          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="share" className="text-sm font-semibold">Shareable profile link</label>
              <Switch id="share" checked={profile.is_public} onCheckedChange={(v) => patch.mutate({ is_public: v })} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{profile.is_public ? "Anyone with the link can see your name, headline, skills and career entries. Salary expectations, preferences and contact details are never shown." : "Off. Your Career ID is private."}</p>
            {profile.is_public && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => copy(shareUrl, "Link")}><Copy /> Copy link</Button>
                <Button asChild variant="outline" size="sm"><Link to="/id/$careerId" params={{ careerId: profile.career_id }}><ExternalLink /> View &amp; download résumé</Link></Button>
              </div>
            )}
          </div>
        </section>

        <div className="mt-4 space-y-4 lg:mt-3">
          <section className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between"><h2 className="text-base font-bold">Professional details</h2><Button variant="ghost" size="sm" onClick={() => setEditing(true)}><Pencil /> Edit</Button></div>
            <p className="mt-2 text-sm leading-relaxed text-foreground/85">{profile.bio || "Add a short professional summary."}</p>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {[["City", profile.city], ["Highest qualification", profile.qualification], ["Experience", `${profile.experience_years} year${profile.experience_years === 1 ? "" : "s"}`], ["Languages", profile.languages.join(", ")]].map(([k, v]) => (
                <div key={k}><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v || "—"}</dd></div>
              ))}
            </dl>
            <div className="mt-3 flex flex-wrap gap-2">{profile.skills.map((s) => <span key={s} className="rounded-md bg-secondary px-2.5 py-1 text-xs font-medium text-primary">{s}</span>)}</div>
            <p className="mt-3 text-xs text-muted-foreground">Skills and details here are self-declared. Private to you: expected salary {profile.expected_salary ? `₹${profile.expected_salary.toLocaleString("en-IN")} / month` : "not set"}, preferred cities, work modes and industries.</p>
          </section>

          {CATEGORIES.map((c) => {
            const list = entries.filter((e) => e.category === c.id);
            return (
              <section key={c.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between"><h2 className="text-base font-bold">{c.label}</h2><Button variant="ghost" size="sm" onClick={() => setAdding(c.id)}><Plus /> Add</Button></div>
                {list.length === 0 && <p className="mt-1 text-sm text-muted-foreground">Nothing added yet.</p>}
                <ul className="divide-y divide-border">
                  {list.map((e) => <EntryRow key={e.id} e={e} busy={entryAction.isPending} onAction={(op) => entryAction.mutate({ id: e.id, op })} />)}
                </ul>
              </section>
            );
          })}

          <section className="rounded-xl border border-border bg-card p-2 text-sm font-medium">
            <button type="button" onClick={() => void signOut()} className="flex h-12 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-muted"><LogOut className="size-5" aria-hidden />Sign out <span className="ml-auto truncate text-xs font-normal text-muted-foreground">{session?.email}</span></button>
          </section>
          <p className="pb-4 text-xs text-muted-foreground">Photo, résumé file and document uploads are pending — they arrive with secure private storage.</p>
        </div>
      </div>

      <Sheet open={editing} onOpenChange={setEditing}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader><SheetTitle>Edit Career ID</SheetTitle><SheetDescription>Details you enter are shown as self-declared.</SheetDescription></SheetHeader>
          {editing && <DetailsForm profile={profile} saving={patch.isPending} onSave={(v) => patch.mutate(v, { onSuccess: () => { setEditing(false); toast.success("Career ID updated"); } })} />}
        </SheetContent>
      </Sheet>

      <Dialog open={adding !== null} onOpenChange={(o) => !o && setAdding(null)}>
        <DialogContent className="max-w-lg">
          {adding && <EntryForm category={adding} userId={userId} onDone={() => { setAdding(null); void refresh(); }} />}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function EntryRow({ e, busy, onAction }: { e: CareerEntry; busy: boolean; onAction: (op: "delete" | "request" | "cancel") => void }) {
  return (
    <li className="py-3">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-medium">{e.title}</p>
          <p className="text-sm text-muted-foreground">{[e.organization, e.period].filter(Boolean).join(" · ")}</p>
          {e.description && <p className="mt-1 text-sm text-foreground/85">{e.description}</p>}
          {e.link && <a href={e.link} target="_blank" rel="noreferrer noopener" className="mt-1 inline-block break-all text-sm font-medium text-primary">{e.link}</a>}
        </div>
        <StatusBadge status={e.verification_status} />
      </div>
      <div className="mt-1 flex gap-1">
        {(e.verification_status === "self_declared" || e.verification_status === "rejected") && <Button variant="ghost" size="sm" disabled={busy} onClick={() => onAction("request")}><ShieldCheck /> Request verification</Button>}
        {e.verification_status === "pending" && <Button variant="ghost" size="sm" disabled={busy} onClick={() => onAction("cancel")}>Cancel request</Button>}
        <Button variant="ghost" size="sm" disabled={busy} aria-label={`Delete ${e.title}`} onClick={() => onAction("delete")}><Trash2 /> Delete</Button>
      </div>
    </li>
  );
}

function DetailsForm({ profile, saving, onSave }: { profile: Profile; saving: boolean; onSave: (v: Partial<Profile>) => void }) {
  const [f, setF] = useState({
    full_name: profile.full_name, headline: profile.headline, city: profile.city, bio: profile.bio, qualification: profile.qualification,
    experience_years: String(profile.experience_years), skills: profile.skills.join(", "), languages: profile.languages.join(", "),
    expected_salary: profile.expected_salary ? String(profile.expected_salary) : "", preferred_cities: profile.preferred_cities.join(", "),
    preferred_industries: profile.preferred_industries.join(", "), work_modes: profile.work_modes, account_type: profile.account_type,
  });
  const [err, setErr] = useState("");
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const text = (label: string, k: "full_name" | "headline" | "city" | "skills" | "languages" | "preferred_cities" | "preferred_industries", max: number, hint?: string) => (
    <label className="block text-sm font-medium">{label}
      <input value={f[k]} onChange={set(k)} maxLength={max} className={field} />
      {hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.full_name.trim().length < 2) return setErr("Enter your full name.");
    const years = Number(f.experience_years || 0);
    const salary = f.expected_salary ? Number(f.expected_salary) : null;
    if (!Number.isInteger(years) || years < 0 || years > 60) return setErr("Enter experience between 0 and 60 years.");
    if (salary !== null && (!Number.isFinite(salary) || salary > 100000000)) return setErr("Enter a valid monthly salary.");
    setErr("");
    onSave({
      full_name: f.full_name.trim(), headline: f.headline.trim(), city: f.city.trim(), bio: f.bio.trim(), qualification: f.qualification,
      experience_years: years, skills: splitList(f.skills), languages: splitList(f.languages), expected_salary: salary,
      preferred_cities: splitList(f.preferred_cities), preferred_industries: splitList(f.preferred_industries), work_modes: f.work_modes, account_type: f.account_type,
    });
  };
  return (
    <form onSubmit={submit} className="space-y-3 px-4 pb-6">
      {text("Full name", "full_name", 120)}
      {text("Professional headline", "headline", 160)}
      {text("City", "city", 80)}
      <label className="block text-sm font-medium">Professional summary
        <Textarea value={f.bio} onChange={set("bio")} rows={4} maxLength={1500} className="mt-1.5" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Highest qualification
          <select value={f.qualification} onChange={set("qualification")} className={field}><option value="">Select</option>{QUALIFICATIONS.map((q) => <option key={q}>{q}</option>)}</select>
        </label>
        <label className="block text-sm font-medium">Experience (years)
          <input inputMode="numeric" value={f.experience_years} onChange={(e) => setF((p) => ({ ...p, experience_years: e.target.value.replace(/\D/g, "") }))} className={field} />
        </label>
      </div>
      {text("Skills", "skills", 600, "Separate with commas.")}
      {text("Languages", "languages", 300, "Separate with commas.")}
      <fieldset className="space-y-3 rounded-xl border border-border p-3">
        <legend className="px-1 text-sm font-semibold">Private career preferences</legend>
        <p className="text-xs text-muted-foreground">Used only to explain your matches. Never shown on your shared Career ID.</p>
        <label className="block text-sm font-medium">Expected salary (₹ / month)
          <input inputMode="numeric" value={f.expected_salary} onChange={(e) => setF((p) => ({ ...p, expected_salary: e.target.value.replace(/\D/g, "") }))} className={field} />
        </label>
        {text("Preferred cities", "preferred_cities", 300, "Separate with commas.")}
        {text("Preferred industries", "preferred_industries", 300, "Separate with commas.")}
        <div className="text-sm font-medium">Work mode
          <div className="mt-1.5 flex flex-wrap gap-4 font-normal">
            {WORK_MODES.map((m) => (
              <label key={m} className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[var(--primary)]" checked={f.work_modes.includes(m)} onChange={(e) => setF((p) => ({ ...p, work_modes: e.target.checked ? [...p.work_modes, m] : p.work_modes.filter((x) => x !== m) }))} />{m}</label>
            ))}
          </div>
        </div>
      </fieldset>
      <label className="block text-sm font-medium">I use JOBOKA as
        <select value={f.account_type} onChange={set("account_type")} className={field}><option value="seeker">A professional</option><option value="employer">An employer</option><option value="both">Both</option></select>
      </label>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
    </form>
  );
}

function EntryForm({ category, userId, onDone }: { category: CategoryId; userId: string; onDone: () => void }) {
  const label = CATEGORIES.find((c) => c.id === category)?.label ?? "Entry";
  const [f, setF] = useState({ title: "", organization: "", period: "", description: "", link: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim()) return setErr("Add a title.");
    const link = f.link.trim();
    if (link && !/^https:\/\/\S+\.\S+$/.test(link)) return setErr("Links must start with https://");
    setBusy(true);
    const { error } = await supabase.from("career_entries").insert({ user_id: userId, category, title: f.title.trim(), organization: f.organization.trim(), period: f.period.trim(), description: f.description.trim(), link });
    setBusy(false);
    if (error) return setErr("Could not save. Please try again.");
    toast.success("Added to your Career ID");
    onDone();
  };
  return (
    <form onSubmit={(e) => void submit(e)} className="space-y-3">
      <DialogHeader><DialogTitle>Add to {label.toLowerCase()}</DialogTitle><DialogDescription>Saved as self-declared. You can request verification afterwards.</DialogDescription></DialogHeader>
      <label className="block text-sm font-medium">Title<input value={f.title} onChange={set("title")} maxLength={160} className={field} placeholder={category === "education" ? "BBA, Marketing" : category === "experience" ? "Marketing Associate" : ""} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">Organisation<input value={f.organization} onChange={set("organization")} maxLength={160} className={field} /></label>
        <label className="block text-sm font-medium">Period<input value={f.period} onChange={set("period")} maxLength={60} className={field} placeholder="2022 – present" /></label>
      </div>
      <label className="block text-sm font-medium">Description<Textarea value={f.description} onChange={set("description")} rows={3} maxLength={1000} className="mt-1.5" /></label>
      <label className="block text-sm font-medium">Link (optional)<input value={f.link} onChange={set("link")} maxLength={300} className={field} placeholder="https://" /></label>
      {err && <p className="text-sm text-destructive">{err}</p>}
      <DialogFooter><Button type="submit" disabled={busy}>{busy ? "Saving…" : "Add"}</Button></DialogFooter>
    </form>
  );
}
