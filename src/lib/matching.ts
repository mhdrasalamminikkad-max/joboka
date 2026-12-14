import type { CandidateProfile, Job } from "./demo-data";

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

const norm = (s: string) => s.trim().toLowerCase();

export function computeMatch(c: CandidateProfile, j: Job): MatchResult {
  const reasons: MatchReason[] = [];
  const cs = new Set(c.skills.map(norm));

  const qualOk = norm(c.qualification) === norm(j.mandatoryQualification);

  // Skills: required count 80%, preferred 20%
  const req = j.requiredSkills.filter((s) => cs.has(norm(s)));
  const pref = j.preferredSkills.filter((s) => cs.has(norm(s)));
  const reqRatio = j.requiredSkills.length ? req.length / j.requiredSkills.length : 1;
  const prefRatio = j.preferredSkills.length ? pref.length / j.preferredSkills.length : 1;
  const skills = MATCH_WEIGHTS.skills * (0.8 * reqRatio + 0.2 * prefRatio);
  if (req.length) reasons.push({ ok: true, text: `${req.length} of ${j.requiredSkills.length} required skills matched` });
  j.requiredSkills.filter((s) => !cs.has(norm(s))).forEach((s) => reasons.push({ ok: false, text: `Additional skill required: ${s}` }));

  // Experience
  let experience = 0;
  if (c.experienceYears >= j.experienceMin) {
    experience = MATCH_WEIGHTS.experience;
    reasons.push({ ok: true, text: "Experience meets requirement" });
  } else {
    const gap = j.experienceMin - c.experienceYears;
    experience = Math.max(0, MATCH_WEIGHTS.experience * (1 - gap / Math.max(j.experienceMin, 1)));
    reasons.push({ ok: false, text: `Needs ${gap} more year${gap === 1 ? "" : "s"} of experience` });
  }

  // Salary
  let salary = 0;
  if (c.expectedSalary <= j.salaryMax) {
    salary = MATCH_WEIGHTS.salary;
    reasons.push({ ok: true, text: "Salary expectations align" });
  } else {
    const over = (c.expectedSalary - j.salaryMax) / j.salaryMax;
    salary = Math.max(0, MATCH_WEIGHTS.salary * (1 - over * 2));
    reasons.push({ ok: false, text: "Expected salary is above the offered range" });
  }

  // Location + work mode
  const cityOk = j.workMode === "Remote" || c.preferredCities.map(norm).includes(norm(j.city));
  const modeOk = c.workModes.includes(j.workMode) || j.workMode === "Remote";
  const location = (cityOk ? 6 : 0) + (modeOk ? 4 : 0);
  reasons.push(cityOk ? { ok: true, text: "Preferred location matches" } : { ok: false, text: `Located outside your preferred cities (${j.city})` });

  const qualification = qualOk ? MATCH_WEIGHTS.qualification : 0;
  if (!qualOk) reasons.push({ ok: false, text: `Mandatory qualification: ${j.mandatoryQualification}` });

  const preferences =
    (c.preferredIndustries.map(norm).includes(norm(j.industry)) ? 6 : 0) + (c.preferredTypes.includes(j.type) ? 4 : 0);

  const breakdown = { skills, experience, salary, location, qualification, preferences };
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);

  return { eligible: qualOk, score: qualOk ? Math.round(total) : 0, breakdown, reasons };
}
