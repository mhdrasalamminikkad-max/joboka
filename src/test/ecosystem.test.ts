import { describe, expect, it } from "vitest";
import type { CandidateProfile, Job } from "@/lib/joboka-types";
import { evaluateAutopilotMatch, evaluateEliteEligibility } from "@/lib/matching";
import { moderateFeedSubmission } from "@/lib/moderation";

const candidate: CandidateProfile = {
  firstName: "Asha",
  name: "Asha Menon",
  headline: "Senior Product Engineer",
  location: "Kochi, Kerala",
  city: "Kochi",
  experienceYears: 6,
  qualification: "Bachelor's",
  skills: ["TypeScript", "React", "PostgreSQL", "System Design"],
  expectedSalary: 95000,
  preferredCities: ["Kochi"],
  workModes: ["Hybrid", "Remote"],
  preferredIndustries: ["Information Technology"],
  preferredTypes: ["Full-time"],
  verified: true,
  desiredRole: "Product Engineer",
  minAcceptableSalary: 80000,
  requiredBenefits: ["Health insurance"],
  excludedEmployers: ["Current Corp"],
  availabilityMode: "open",
};

const sampleJob: Job = {
  id: "job-1",
  title: "Lead Product Engineer",
  companyId: "c1",
  location: "Kochi, Kerala",
  city: "Kochi",
  salaryMin: 90000,
  salaryMax: 130000,
  type: "Full-time",
  workMode: "Hybrid",
  industry: "Information Technology",
  experienceMin: 5,
  experienceMax: 8,
  postedDaysAgo: 0,
  elite: false,
  description: "Lead frontend and platform architecture.",
  responsibilities: [],
  qualifications: [],
  requiredSkills: ["TypeScript", "React", "PostgreSQL"],
  preferredSkills: [],
  mandatoryQualification: "Bachelor's",
  benefits: ["Health insurance", "Flexible hours"],
  vacanciesCount: 1,
  closingDate: null,
  hiringTimeline: "2–4 weeks",
  workingConditions: "Hybrid 3 days",
  isExpired: false,
};

describe("Career Autopilot", () => {
  it("matches compatible non-excluded employers with reasons", () => {
    const res = evaluateAutopilotMatch(candidate, sampleJob, "Malabar Tech Labs");
    expect(res.excludedByEmployer).toBe(false);
    expect(res.matched).toBe(true);
    expect(res.autopilotReasons.length).toBeGreaterThan(0);
  });

  it("hides matches from excluded current employers", () => {
    const res = evaluateAutopilotMatch(candidate, sampleJob, "Current Corp India Pvt Ltd");
    expect(res.excludedByEmployer).toBe(true);
    expect(res.matched).toBe(false);
  });

  it("pauses when availabilityMode is not_interested", () => {
    const res = evaluateAutopilotMatch(
      { ...candidate, availabilityMode: "not_interested" },
      sampleJob,
      "Malabar Tech Labs",
    );
    expect(res.matched).toBe(false);
  });
});

describe("Elite eligibility", () => {
  it("requires verified/milestone credentials and senior experience", () => {
    const pass = evaluateEliteEligibility(
      {
        experience_years: 6,
        skills: ["Architecture", "SQL", "TypeScript", "Leadership"],
        headline: "Principal Engineer",
      },
      [{ category: "achievement", verification_status: "verified" }],
    );
    expect(pass.eligible).toBe(true);

    const fail = evaluateEliteEligibility(
      { experience_years: 2, skills: ["SQL"], headline: "Dev" },
      [],
    );
    expect(fail.eligible).toBe(false);
  });
});

describe("Career Feed moderation", () => {
  it("approves genuine career achievements", () => {
    const res = moderateFeedSubmission(
      "Launched Kerala Healthcare Portal",
      "Shipped an accessible bilingual portal serving 12 districts using TypeScript and Postgres.",
      "https://example.com/case-study",
    );
    expect(res.status).toBe("approved");
  });

  it("flags placement commission scams and spam", () => {
    const feeScam = moderateFeedSubmission(
      "Urgent opening",
      "Pay registration fee and security deposit for job confirmation today.",
      "",
    );
    expect(feeScam.status).toBe("flagged");
  });
});
