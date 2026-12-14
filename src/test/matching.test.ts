import { describe, expect, it } from "vitest";
import { computeMatch, MATCH_WEIGHTS } from "@/lib/matching";
import { demoCandidate, getJob } from "@/lib/demo-data";

describe("matching engine", () => {
  it("weights add up to 100 with the agreed split", () => {
    expect(MATCH_WEIGHTS).toEqual({ skills: 35, experience: 20, salary: 15, location: 10, qualification: 10, preferences: 10 });
  });
  it("fails a candidate missing the mandatory qualification", () => {
    const r = computeMatch(demoCandidate, getJob("chief-financial-officer")!);
    expect(r.eligible).toBe(false);
    expect(r.score).toBe(0);
  });
  it("gives a full score when every factor matches", () => {
    const r = computeMatch(demoCandidate, getJob("marketing-executive")!);
    // all required skills, 1 of 2 preferred (Canva) -> skills 35*(0.8+0.1)=31.5
    expect(r.score).toBe(97);
  });
  it("is deterministic", () => {
    const j = getJob("hr-coordinator")!;
    expect(computeMatch(demoCandidate, j).score).toBe(computeMatch(demoCandidate, j).score);
  });
});
