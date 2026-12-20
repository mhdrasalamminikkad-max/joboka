import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/hooks/use-session";
import { submitFraudReportFn } from "@/lib/career-fns";

export const REPORT_REASONS = [
  ["agent", "Posted by a recruitment agent, not the employer"],
  ["payment", "Asked for money or an advance payment"],
  ["fake_vacancy", "Vacancy looks fake or does not exist"],
  ["impersonation", "Pretending to be another company or person"],
  ["misleading_salary", "Misleading salary information"],
  ["fake_company", "Company profile looks fake"],
  ["data_misuse", "Asked for sensitive personal information"],
  ["other", "Something else"],
] as const;

export function ReportDialog({
  targetType,
  targetRef,
  targetLabel,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  hideTrigger = false,
}: {
  targetType: "vacancy" | "company" | "user" | "message";
  targetRef: string;
  targetLabel: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const session = useSession();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = controlledOnOpenChange ?? setUncontrolledOpen;
  const [reason, setReason] = useState<string>("agent");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const submit = async () => {
    if (!session) return;
    const text = details.trim();
    if (text.length < 10) return setErr("Please describe what happened (at least 10 characters).");
    setBusy(true);
    try {
      await submitFraudReportFn({
        data: {
          target_type: targetType,
          target_ref: targetRef,
          target_label: targetLabel,
          reason: reason as (typeof REPORT_REASONS)[number][0],
          details: text.slice(0, 2000),
        },
      });
    } catch {
      setBusy(false);
      return setErr("Your report could not be sent. Please try again.");
    }
    setBusy(false);
    setOpen(false);
    setDetails("");
    toast.success("Report received", {
      description: "The JOBOKA team will review it. You can't be identified to the reported party.",
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        setErr("");
      }}
    >
      {!hideTrigger && (
        <DialogTrigger asChild>
          <button
            type="button"
            className="inline-flex h-11 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-destructive"
          >
            <Flag className="size-4" aria-hidden />
            Report a concern
          </button>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Report a concern</DialogTitle>
          <DialogDescription>{targetLabel}</DialogDescription>
        </DialogHeader>
        {session ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium">
              What is the problem?
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[9px] border border-input bg-card px-3 text-sm"
              >
                {REPORT_REASONS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium">
              What happened?
              <Textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                maxLength={2000}
                className="mt-1.5"
                placeholder="Include dates, names and anything that was asked of you."
              />
            </label>
            <p className="text-xs text-muted-foreground">
              JOBOKA employers never charge candidates. Reports are reviewed by a person;
              verification reduces fraud but cannot remove it entirely.
            </p>
            {err && <p className="text-sm text-destructive">{err}</p>}
          </div>
        ) : (
          <p className="text-sm">
            Please{" "}
            <Link to="/login" className="font-semibold text-primary">
              sign in
            </Link>{" "}
            to send a report, so the team can follow up with you.
          </p>
        )}
        {session && (
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button disabled={busy} onClick={() => void submit()}>
              {busy ? "Sending…" : "Send report"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
