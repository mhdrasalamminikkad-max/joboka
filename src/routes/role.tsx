import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Building2, Check, User, Users } from "lucide-react";
import { toast } from "sonner";
import { BackButton } from "@/components/joboka/ui";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { updateProfileFn } from "@/lib/career-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/role")({
  head: () => ({
    meta: [
      { title: "Choose how you'll use Joboka" },
      { name: "description", content: "Join Joboka as a job seeker, an employer, or both." },
      { property: "og:title", content: "Choose how you'll use Joboka" },
      { property: "og:description", content: "Job seeker, employer, or both." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RolePage,
});

const roles = [
  {
    id: "seeker",
    icon: User,
    t: "I'm a Job Seeker",
    d: "Find opportunities and receive job proposals",
  },
  {
    id: "employer",
    icon: Building2,
    t: "I'm an Employer",
    d: "Hire the right talent and receive applications",
  },
  { id: "both", icon: Users, t: "Both", d: "Find a job and hire talent" },
] as const;

function RolePage() {
  const session = useSession();
  const qc = useQueryClient();
  const [role, setRole] = useState<"seeker" | "employer" | "both">(
    (session?.profile.account_type as "seeker" | "employer" | "both" | undefined) ?? "seeker",
  );
  const nav = useNavigate();

  const switchMutation = useMutation({
    mutationFn: (account_type: "seeker" | "employer" | "both") =>
      updateProfileFn({ data: { account_type } }),
    onSuccess: (_updated, account_type) => {
      qc.setQueryData<{ profile: { account_type: string } } | null>(["session"], (old) =>
        old ? { ...old, profile: { ...old.profile, account_type } } : old,
      );
      void qc.invalidateQueries({ queryKey: ["session"] });
      void qc.invalidateQueries({ queryKey: ["profile-bundle"] });
      toast.success("Account role updated");
      void nav({ to: account_type === "employer" ? "/employer" : "/home" });
    },
    onError: () => toast.error("Could not update role. Please try again."),
  });

  return (
    <div className="flex min-h-dvh justify-center bg-card md:items-center md:bg-background">
      <div className="flex w-full max-w-md flex-col px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 md:rounded-2xl md:border md:border-border md:bg-card md:p-8">
        <BackButton fallback={session ? "/home" : "/welcome"} />
        <h1 className="mt-4 text-[26px] font-bold leading-tight">How do you want to use Joboka?</h1>
        <p className="mt-2 text-muted-foreground">
          Choose your primary role. You can switch or add another role later.
        </p>
        <fieldset className="mt-6 space-y-3">
          <legend className="sr-only">Role</legend>
          {roles.map((r) => {
            const on = role === r.id;
            return (
              <label
                key={r.id}
                className={cn(
                  "flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-colors",
                  on
                    ? "border-primary bg-secondary/40 ring-1 ring-primary"
                    : "border-border hover:border-primary/40",
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={r.id}
                  checked={on}
                  onChange={() => setRole(r.id)}
                  className="sr-only"
                />
                <r.icon className="size-7 shrink-0 text-primary" strokeWidth={1.6} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{r.t}</span>
                  <span className="block text-sm text-muted-foreground">{r.d}</span>
                </span>
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-muted-foreground/40",
                  )}
                >
                  {on && <Check className="size-3.5" strokeWidth={3} />}
                </span>
              </label>
            );
          })}
        </fieldset>
        <Button
          size="lg"
          className="mt-auto w-full md:mt-8"
          disabled={switchMutation.isPending}
          onClick={() => {
            if (session) {
              switchMutation.mutate(role);
            } else {
              void nav({ to: "/login", search: { mode: "signup", role } });
            }
          }}
        >
          {switchMutation.isPending ? "Saving…" : session ? "Save role & continue" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
