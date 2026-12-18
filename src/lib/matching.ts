import type { CandidateProfile, Job } from "./joboka-types";

/** Transparent rule-based weights (sum = 100). Paid plans never change these. */
export const MATCH_WEIGHTS = {
  skills: 35,
  experience: 20,
  salary: 15,
  location: 10,
  qualification: 10,
  preferences: 10,
} as const;

export interface MatchReason {
  ok: boolean;
  text: string;
}

export interface MatchResult {
  eligible: boolean;
  score: number;
  breakdown: Record<keyof typeof MATCH_WEIGHTS, number>;
  reasons: MatchReason[];
}

export interface AutopilotEvaluation {
  matched: boolean;
  excludedByEmployer: boolean;
  match: MatchResult;
  autopilotReasons: string[];
}

const norm = (s: string) => s.trim().toLowerCase();

/**
 * Job-relevant compatibility score. Strictly excludes protected personal traits
 * (religion, caste, race, gender, disability) and never applies paid boosts.
 */
export function computeMatch(c: CandidateProfile, j: Job): MatchResult {
  const reasons: MatchReason[] = [];
  const cs = new Set(c.skills.map(norm));

  const qualOk =
    !j.mandatoryQualification || norm(c.qualification) === norm(j.mandatoryQualification);

  // Skills: required count 80%, preferred 20%
  const req = j.requiredSkills.filter((s) => cs.has(norm(s)));
  const pref = j.preferredSkills.filter((s) => cs.has(norm(s)));
  const reqRatio = j.requiredSkills.length ? req.length / j.requiredSkills.length : 1;
  const prefRatio = j.preferredSkills.length ? pref.length / j.preferredSkills.length : 1;
  const skills = MATCH_WEIGHTS.skills * (0.8 * reqRatio + 0.2 * prefRatio);
  if (req.length) {
    reasons.push({
      ok: true,
      text: `${req.length} of ${j.requiredSkills.length} required skills matched`,
    });
  }
  j.requiredSkills
    .filter((s) => !cs.has(norm(s)))
    .forEach((s) => reasons.push({ ok: false, text: `Additional skill required: ${s}` }));

  // Experience
  let experience = 0;
  if (c.experienceYears >= j.experienceMin) {
    experience = MATCH_WEIGHTS.experience;
    reasons.push({ ok: true, text: "Experience meets requirement" });
  } else {
    const gap = j.experienceMin - c.experienceYears;
    experience = Math.max(0, MATCH_WEIGHTS.experience * (1 - gap / Math.max(j.experienceMin, 1)));
    reasons.push({
      ok: false,
      text: `Needs ${gap} more year${gap === 1 ? "" : "s"} of experience`,
    });
  }

  // Salary
  let salary = 0;
  if (c.expectedSalary <= 0 || c.expectedSalary <= j.salaryMax) {
    salary = MATCH_WEIGHTS.salary;
    if (c.expectedSalary > 0) {
      reasons.push({ ok: true, text: "Salary expectations align" });
    }
  } else {
    const over = (c.expectedSalary - j.salaryMax) / Math.max(j.salaryMax, 1);
    salary = Math.max(0, MATCH_WEIGHTS.salary * (1 - over * 2));
    reasons.push({ ok: false, text: "Expected salary is above the offered range" });
  }

  // Location + work mode
  const cityOk = j.workMode === "Remote" || c.preferredCities.map(norm).includes(norm(j.city));
  const modeOk = c.workModes.includes(j.workMode) || j.workMode === "Remote";
  const location = (cityOk ? 6 : 0) + (modeOk ? 4 : 0);
  reasons.push(
    cityOk
      ? { ok: true, text: "Preferred location matches" }
      : { ok: false, text: `Located outside your preferred cities (${j.city})` },
  );

  const qualification = qualOk ? MATCH_WEIGHTS.qualification : 0;
  if (!qualOk) {
    reasons.push({ ok: false, text: `Mandatory qualification: ${j.mandatoryQualification}` });
  }

  const preferences =
    (c.preferredIndustries.map(norm).includes(norm(j.industry)) ? 6 : 0) +
    (c.preferredTypes.includes(j.type) ? 4 : 0);

  if (c.desiredRole && norm(j.title).includes(norm(c.desiredRole))) {
    reasons.push({ ok: true, text: `Title aligns with desired role (${c.desiredRole})` });
  }

  const breakdown = { skills, experience, salary, location, qualification, preferences };
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

  return { eligible: qualOk, score: qualOk ? Math.round(total) : 0, breakdown, reasons };
}

/**
 * Evaluates Career Autopilot suitability without ever submitting proposals automatically.
 */
export function evaluateAutopilotMatch(
  c: CandidateProfile,
  j: Job,
  companyName?: string,
): AutopilotEvaluation {
  const excluded = (c.excludedEmployers ?? []).map(norm).filter(Boolean);
  const companyNorm = companyName ? norm(companyName) : "";
  const excludedByEmployer = Boolean(
    companyNorm && excluded.some((ex) => companyNorm.includes(ex) || ex.includes(companyNorm)),
  );

  const match = computeMatch(c, j);
  const autopilotReasons: string[] = [];

  if (c.availabilityMode === "not_interested" || excludedByEmployer || j.isExpired) {
    return { matched: false, excludedByEmployer, match, autopilotReasons };
  }

  const minFloor = c.minAcceptableSalary ?? 0;
  if (minFloor > 0 && j.salaryMax < minFloor) {
    return { matched: false, excludedByEmployer: false, match, autopilotReasons };
  }
  if (minFloor > 0 && j.salaryMax >= minFloor) {
    autopilotReasons.push(`Meets minimum acceptable pay (≥ ₹${minFloor.toLocaleString("en-IN")})`);
  }

  if (c.desiredRole && norm(j.title).includes(norm(c.desiredRole))) {
    autopilotReasons.push(`Matches desired position "${c.desiredRole}"`);
  }

  const reqBenefits = (c.requiredBenefits ?? []).map(norm).filter(Boolean);
  if (reqBenefits.length > 0) {
    const jobBenefits = j.benefits.map(norm);
    const hit = reqBenefits.filter((rb) => jobBenefits.some((jb) => jb.includes(rb)));
    if (hit.length > 0) {
      autopilotReasons.push(`Includes ${hit.length} preferred benefit${hit.length > 1 ? "s" : ""}`);
    }
  }

  for (const r of match.reasons) {
    if (r.ok && autopilotReasons.length < 4) {
      autopilotReasons.push(r.text);
    }
  }

  const matched = match.eligible && match.score >= 55;
  return { matched, excludedByEmployer: false, match, autopilotReasons };
}

/**
 * Transparent credential-based eligibility for JOBOKA Elite (separate from billing).
 */
export function evaluateEliteEligibility(
  profile: { experience_years: number; skills: string[]; headline: string },
  entries: ReadonlyArray<{ category: string; verification_status: string }>,
): { eligible: boolean; points: number; checks: Array<{ ok: boolean; label: string }> } {
  const verifiedCount = entries.filter((e) => e.verification_status === "verified").length;
  const seniorEntries = entries.filter((e) =>
    ["experience", "achievement", "milestone", "recommendation"].includes(e.category),
  ).length;

  const checks = [
    {
      ok: profile.experience_years >= 5,
      label: "5+ years of documented leadership or specialist experience",
    },
    {
      ok: verifiedCount >= 1 || seniorEntries >= 2,
      label: "At least 1 verified credential or 2 career milestone/achievement entries",
    },
    {
      ok: profile.skills.length >= 4 && profile.headline.trim().length >= 6,
      label: "Complete executive headline and at least 4 core competencies",
    },
  ];

  const points = checks.filter((x) => x.ok).length;
  return {
    eligible: points === checks.length,
    points,
    checks,
  };
}
