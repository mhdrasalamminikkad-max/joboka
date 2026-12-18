import { describe, expect, it } from "vitest";
import type { CandidateProfile, Job } from "@/lib/joboka-types";
import { computeMatch, MATCH_WEIGHTS } from "@/lib/matching";

const sampleCandidate: CandidateProfile = {
  firstName: "Asha",
  name: "Asha Menon",
  headline: "Digital Marketing Specialist",
  location: "Kochi, Kerala",
  city: "Kochi",
  experienceYears: 3,
  qualification: "Bachelor's",
  skills: ["SEO", "Social Media", "Analytics", "Content Writing"],
  expectedSalary: 32000,
  preferredCities: ["Kochi", "Kozhikode"],
  workModes: ["Hybrid", "On-site"],
  preferredIndustries: ["Information Technology"],
  preferredTypes: ["Full-time"],
  verified: true,
};

const baseJob: Job = {
  id: "job-1",
  title: "Marketing Executive",
  companyId: "company-1",
  location: "Kochi, Kerala",
  city: "Kochi",
  salaryMin: 25000,
  salaryMax: 40000,
  type: "Full-time",
  workMode: "Hybrid",
  industry: "Information Technology",
  experienceMin: 2,
  experienceMax: 4,
  postedDaysAgo: 1,
  elite: false,
  description: "Drive digital campaigns across Kerala.",
  responsibilities: [],
  qualifications: [],
  requiredSkills: ["SEO", "Analytics"],
  preferredSkills: ["Content Writing"],
  mandatoryQualification: "Bachelor's",
  benefits: [],
  vacanciesCount: 1,
  closingDate: null,
  hiringTimeline: "2–4 weeks",
  workingConditions: "Hybrid",
  isExpired: false,
};

describe("computeMatch", () => {
  it("sums match weights to 100", () => {
    const sum = Object.values(MATCH_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(sum).toBe(100);
  });

  it("scores eligible candidates positively", () => {
    const r = computeMatch(sampleCandidate, baseJob);
    expect(r.eligible).toBe(true);
    expect(r.score).toBeGreaterThan(70);
  });

  it("gates score to 0 when mandatory qualification differs", () => {
    const r = computeMatch(sampleCandidate, {
      ...baseJob,
      mandatoryQualification: "Chartered Accountant",
    });
    expect(r.eligible).toBe(false);
    expect(r.score).toBe(0);
  });

  it("is deterministic", () => {
    expect(computeMatch(sampleCandidate, baseJob).score).toBe(
      computeMatch(sampleCandidate, baseJob).score,
    );
  });
});
