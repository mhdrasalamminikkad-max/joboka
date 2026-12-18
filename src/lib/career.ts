// Career ID rules that do not need the database (kept pure so they can be tested).
import type { CandidateProfile, Job } from "./joboka-types";

export const CATEGORIES = [
  { id: "education", label: "Education" },
  { id: "experience", label: "Employment history" },
  { id: "certification", label: "Certifications" },
  { id: "achievement", label: "Achievements & awards" },
  { id: "project", label: "Completed projects" },
  { id: "portfolio", label: "Work portfolio" },
  { id: "recommendation", label: "Recommendations" },
  { id: "milestone", label: "Career milestones" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const AVAILABILITY = [
  {
    id: "active",
    label: "Actively searching",
    hint: "Shown as available on your shared Career ID.",
  },
  {
    id: "open",
    label: "Open to better opportunities",
    hint: "Shown as open on your shared Career ID.",
  },
  { id: "private", label: "Privately exploring", hint: "Never shown on your shared Career ID." },
  {
    id: "not_interested",
    label: "Not currently interested",
    hint: "Keep your Career ID up to date without being approached.",
  },
] as const;

export const QUALIFICATIONS = [
  "Higher Secondary",
  "Diploma",
  "Bachelor's",
  "Master's",
  "Nursing",
  "Chartered Accountant",
  "Doctorate",
] as const;
export const WORK_MODES = ["On-site", "Hybrid", "Remote"] as const;

export const VERIFICATION_LABEL: Record<string, string> = {
  self_declared: "Self-declared",
  pending: "Verification requested",
  verified: "Verified",
  rejected: "Not verified",
};

export interface ProfileFields {
  full_name: string;
  headline: string;
  city: string;
  bio: string;
  qualification: string;
  skills: string[];
  languages: string[];
  experience_years: number;
  expected_salary: number | null;
  preferred_cities: string[];
  work_modes: string[];
  preferred_industries: string[];
  desired_role?: string;
  career_goals?: string;
  required_benefits?: string[];
  min_acceptable_salary?: number | null;
  company_characteristics?: string[];
  autopilot_enabled?: boolean;
  excluded_employers?: string[];
  availability_mode?: string;
}

/** Ten equal checks; the percentage is computed from what is actually filled in, never hardcoded. */
export function completion(p: ProfileFields, entries: ReadonlyArray<{ category: string }>) {
  const has = (c: string) => entries.some((e) => e.category === c);
  const checks: Array<[boolean, string]> = [
    [p.full_name.trim().length > 1, "Add your full name"],
    [p.headline.trim().length > 0, "Add a professional headline"],
    [p.city.trim().length > 0, "Add your city"],
    [p.bio.trim().length >= 40, "Write a short professional summary"],
    [p.qualification.trim().length > 0, "Choose your highest qualification"],
    [p.skills.length >= 3, "Add at least three skills"],
    [p.languages.length >= 1, "Add the languages you speak"],
    [has("education"), "Add an education entry"],
    [has("experience"), "Add your employment history"],
    [
      has("certification") || has("achievement") || has("project") || has("portfolio"),
      "Add a certification, achievement or project",
    ],
  ];
  const done = checks.filter(([ok]) => ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter(([ok]) => !ok).map(([, t]) => t),
  };
}

export const splitList = (s: string) =>
  Array.from(
    new Set(
      s
        .split(",")
        .map((x) => x.trim().slice(0, 60))
        .filter(Boolean),
    ),
  ).slice(0, 30);

export function toCandidate(p: ProfileFields): CandidateProfile {
  const modes = p.work_modes.filter((m): m is Job["workMode"] =>
    (WORK_MODES as readonly string[]).includes(m),
  );
  const avail =
    p.availability_mode === "active" ||
    p.availability_mode === "open" ||
    p.availability_mode === "private" ||
    p.availability_mode === "not_interested"
      ? p.availability_mode
      : "open";
  return {
    firstName: p.full_name.trim().split(/\s+/)[0] || "there",
    name: p.full_name || "Your name",
    headline: p.headline,
    location: p.city,
    city: p.city,
    experienceYears: p.experience_years,
    qualification: p.qualification,
    skills: p.skills,
    expectedSalary: p.expected_salary ?? 0,
    preferredCities: p.preferred_cities.length ? p.preferred_cities : p.city ? [p.city] : [],
    workModes: modes,
    preferredIndustries: p.preferred_industries,
    preferredTypes: ["Full-time"],
    verified: false,
    desiredRole: p.desired_role ?? "",
    careerGoals: p.career_goals ?? "",
    requiredBenefits: p.required_benefits ?? [],
    minAcceptableSalary: p.min_acceptable_salary ?? 0,
    desiredCompanyTraits: p.company_characteristics ?? [],
    autopilotEnabled: p.autopilot_enabled ?? false,
    excludedEmployers: p.excluded_employers ?? [],
    availabilityMode: avail,
  };
}

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("") || "J";
