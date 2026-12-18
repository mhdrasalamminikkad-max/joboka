import { describe, expect, it } from "vitest";
import { completion, splitList, toCandidate, type ProfileFields } from "@/lib/career";

const empty: ProfileFields = {
  full_name: "",
  headline: "",
  city: "",
  bio: "",
  qualification: "",
  skills: [],
  languages: [],
  experience_years: 0,
  expected_salary: null,
  preferred_cities: [],
  work_modes: [],
  preferred_industries: [],
};

describe("Career ID completion", () => {
  it("is 0% for a blank profile and lists what is missing", () => {
    const r = completion(empty, []);
    expect(r.percent).toBe(0);
    expect(r.missing).toHaveLength(10);
  });
  it("is computed from real fields, 100% only when everything is filled", () => {
    const full: ProfileFields = {
      ...empty,
      full_name: "Asha Nair",
      headline: "Nurse",
      city: "Kochi",
      bio: "Registered nurse with five years of ward and ICU experience.",
      qualification: "Nursing",
      skills: ["Patient Care", "ICU", "Communication"],
      languages: ["Malayalam"],
    };
    expect(completion(full, []).percent).toBe(70);
    expect(
      completion(full, [
        { category: "education" },
        { category: "experience" },
        { category: "project" },
      ]).percent,
    ).toBe(100);
  });
});

describe("Career ID helpers", () => {
  it("splits comma lists, trims and removes duplicates", () => {
    expect(splitList(" Sales, CRM ,Sales,, ")).toEqual(["Sales", "CRM"]);
  });
  it("only passes job-relevant fields to matching", () => {
    const c = toCandidate({
      ...empty,
      full_name: "Asha Nair",
      city: "Kochi",
      work_modes: ["Remote", "Anything"],
    });
    expect(c.firstName).toBe("Asha");
    expect(c.workModes).toEqual(["Remote"]);
    expect(c.preferredCities).toEqual(["Kochi"]);
  });
});
