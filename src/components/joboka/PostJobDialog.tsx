import { useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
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
import { QUALIFICATIONS, splitList } from "@/lib/career";
import { createEmployerJobFn } from "@/lib/career-fns";

const field = "mt-1.5 h-10 w-full rounded-[9px] border border-input bg-card px-3 text-sm";

export function PostJobDialog({ trigger }: { trigger: ReactNode }) {
  const session = useSession();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [f, setF] = useState({
    companyName: "",
    companyIndustry: "Information Technology",
    companyLocation: "Kochi, Kerala",
    companyAbout: "",
    companyCulture: "",
    companySize: "10–50 employees",
    companyWebsite: "",
    registrationNumber: "",
    authorizedRecruiters: "",
    title: "",
    city: "Kochi",
    salaryMin: "25000",
    salaryMax: "45000",
    type: "Full-time" as "Full-time" | "Part-time" | "Contract" | "Internship",
    workMode: "On-site" as "On-site" | "Hybrid" | "Remote",
    experienceMin: "1",
    experienceMax: "3",
    mandatoryQualification: "Bachelor's",
    requiredSkills: "",
    benefits: "Health insurance, Paid leave",
    vacanciesCount: "1",
    closingDate: "",
    hiringTimeline: "2–4 weeks",
    workingConditions: "Monday–Friday, daytime hours",
    elite: false,
    directEmployerConfirmed: false,
    description: "",
  });

  const set = (k: keyof typeof f) => (e: { target: { value: string } }) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    if (f.companyName.trim().length < 2) return setErr("Enter your company name.");
    if (f.title.trim().length < 2) return setErr("Enter the job title.");
    if (f.description.trim().length < 10)
      return setErr("Write a job description (at least 10 characters).");
    if (!f.directEmployerConfirmed)
      return setErr(
        "Confirm direct recruitment: external agents and candidate placement fees are prohibited.",
      );

    setErr("");
    setBusy(true);
    try {
      await createEmployerJobFn({
        data: {
          companyName: f.companyName.trim(),
          companyIndustry: f.companyIndustry.trim(),
          companyLocation: f.companyLocation.trim(),
          companyAbout: f.companyAbout.trim(),
          companyCulture: f.companyCulture.trim(),
          companySize: f.companySize.trim(),
          companyWebsite: f.companyWebsite.trim(),
          registrationNumber: f.registrationNumber.trim(),
          authorizedRecruiters: splitList(f.authorizedRecruiters),
          title: f.title.trim(),
          city: f.city.trim(),
          salaryMin: Number(f.salaryMin) || 20000,
          salaryMax: Number(f.salaryMax) || 40000,
          type: f.type,
          workMode: f.workMode,
          experienceMin: Number(f.experienceMin) || 0,
          experienceMax: Number(f.experienceMax) || 3,
          mandatoryQualification: f.mandatoryQualification,
          requiredSkills: splitList(f.requiredSkills),
          benefits: splitList(f.benefits),
          vacanciesCount: Math.max(1, Number(f.vacanciesCount) || 1),
          closingDate: f.closingDate.trim(),
          hiringTimeline: f.hiringTimeline.trim(),
          workingConditions: f.workingConditions.trim(),
          elite: f.elite,
          directEmployerConfirmed: f.directEmployerConfirmed,
          description: f.description.trim(),
        },
      });
      void qc.invalidateQueries({ queryKey: ["marketplace"] });
      void qc.invalidateQueries({ queryKey: ["employer-workspace"] });
      void qc.invalidateQueries({ queryKey: ["employer-home"] });
      toast.success("Vacancy published to Joboka");
      setOpen(false);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not publish job.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Post a transparent vacancy</DialogTitle>
          <DialogDescription>
            Direct employers only. Salary range, working conditions and timeline are shown up front.
          </DialogDescription>
        </DialogHeader>
        {!session ? (
          <div className="py-4 text-sm">
            Please{" "}
            <Link to="/login" className="font-semibold text-primary underline">
              sign in
            </Link>{" "}
            with Clerk or Google to publish a company and job listing.
          </div>
        ) : (
          <form onSubmit={(e) => void submit(e)} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Company name
                <input
                  required
                  value={f.companyName}
                  onChange={set("companyName")}
                  className={field}
                  placeholder="Acme Kerala Pvt. Ltd."
                />
              </label>
              <label className="block text-sm font-medium">
                Industry
                <input
                  required
                  value={f.companyIndustry}
                  onChange={set("companyIndustry")}
                  className={field}
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Business registration (private)
                <input
                  value={f.registrationNumber}
                  onChange={set("registrationNumber")}
                  className={field}
                  placeholder="CIN / UDYAM / GSTIN (never public)"
                />
              </label>
              <label className="block text-sm font-medium">
                Authorized internal recruiters
                <input
                  value={f.authorizedRecruiters}
                  onChange={set("authorizedRecruiters")}
                  className={field}
                  placeholder="HR Lead, Hiring Manager"
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Job title
                <input
                  required
                  value={f.title}
                  onChange={set("title")}
                  className={field}
                  placeholder="Software Engineer"
                />
              </label>
              <label className="block text-sm font-medium">
                City
                <input required value={f.city} onChange={set("city")} className={field} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <label className="block text-xs font-medium">
                Min ₹/mo
                <input
                  type="number"
                  value={f.salaryMin}
                  onChange={set("salaryMin")}
                  className={field}
                />
              </label>
              <label className="block text-xs font-medium">
                Max ₹/mo
                <input
                  type="number"
                  value={f.salaryMax}
                  onChange={set("salaryMax")}
                  className={field}
                />
              </label>
              <label className="block text-xs font-medium">
                Type
                <select value={f.type} onChange={set("type")} className={field}>
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </label>
              <label className="block text-xs font-medium">
                Mode
                <select value={f.workMode} onChange={set("workMode")} className={field}>
                  <option>On-site</option>
                  <option>Hybrid</option>
                  <option>Remote</option>
                </select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="block text-xs font-medium">
                Openings
                <input
                  type="number"
                  min={1}
                  value={f.vacanciesCount}
                  onChange={set("vacanciesCount")}
                  className={field}
                />
              </label>
              <label className="block text-xs font-medium">
                Closing date
                <input
                  type="date"
                  value={f.closingDate}
                  onChange={set("closingDate")}
                  className={field}
                />
              </label>
              <label className="block text-xs font-medium">
                Expected timeline
                <input
                  value={f.hiringTimeline}
                  onChange={set("hiringTimeline")}
                  className={field}
                  placeholder="2–4 weeks"
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Mandatory qualification
                <select
                  value={f.mandatoryQualification}
                  onChange={set("mandatoryQualification")}
                  className={field}
                >
                  <option value="">Any</option>
                  {QUALIFICATIONS.map((q) => (
                    <option key={q}>{q}</option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Required skills (comma separated)
                <input
                  value={f.requiredSkills}
                  onChange={set("requiredSkills")}
                  className={field}
                  placeholder="React, TypeScript, SQL"
                />
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                Working conditions
                <input
                  value={f.workingConditions}
                  onChange={set("workingConditions")}
                  className={field}
                />
              </label>
              <label className="block text-sm font-medium">
                Employee benefits
                <input value={f.benefits} onChange={set("benefits")} className={field} />
              </label>
            </div>
            <label className="block text-sm font-medium">
              Description
              <Textarea
                required
                rows={3}
                value={f.description}
                onChange={set("description")}
                className="mt-1.5"
                placeholder="Role overview, responsibilities, and team details..."
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={f.elite}
                onChange={(e) => setF((p) => ({ ...p, elite: e.target.checked }))}
                className="size-4 accent-[var(--primary)]"
              />
              Mark as JOBOKA Elite senior/executive search
            </label>
            <label className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 p-2.5 text-xs">
              <input
                type="checkbox"
                checked={f.directEmployerConfirmed}
                onChange={(e) => setF((p) => ({ ...p, directEmployerConfirmed: e.target.checked }))}
                className="mt-0.5 size-4 accent-[var(--primary)]"
              />
              <span>
                I confirm we are the direct employer (not an external agent) and will never charge
                placement commissions or advance fees.
              </span>
            </label>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={busy}>
                {busy ? "Publishing…" : "Publish Vacancy"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
