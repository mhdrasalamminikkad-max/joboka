import type { FeedCategory } from "./joboka-types";

export const FEED_CATEGORIES: Array<{
  id: FeedCategory;
  label: string;
  careerCategory?:
    | "education"
    | "experience"
    | "certification"
    | "achievement"
    | "project"
    | "portfolio"
    | "recommendation"
    | "milestone";
}> = [
  { id: "achievement", label: "Professional Achievement", careerCategory: "achievement" },
  { id: "education", label: "Educational Qualification", careerCategory: "education" },
  { id: "certification", label: "Certification", careerCategory: "certification" },
  { id: "project", label: "Completed Project", careerCategory: "project" },
  { id: "portfolio", label: "Work Portfolio", careerCategory: "portfolio" },
  { id: "promotion", label: "Promotion / Role Milestone", careerCategory: "milestone" },
  { id: "milestone", label: "Career Milestone", careerCategory: "milestone" },
  { id: "research", label: "Career Research" },
  { id: "industry_insight", label: "Industry Insight" },
  { id: "learning", label: "Professional Learning" },
  { id: "company_achievement", label: "Company Achievement" },
  { id: "hiring_announcement", label: "Genuine Hiring Announcement" },
];

const BLOCKED_PATTERNS: Array<{ re: RegExp; reason: string }> = [
  {
    re: /\b(pay\s+registration\s+fee|placement\s+commission|security\s+deposit\s+for\s+job|whatsapp\s+for\s+fee)\b/i,
    reason: "Suspected placement fee or advance payment solicitation (Zero-Agent violation).",
  },
  {
    re: /\b(crypto\s+airdrop|guaranteed\s+returns|forex\s+signal|dm\s+for\s+promo|buy\s+followers|casino|betting)\b/i,
    reason: "Commercial spam or unrelated promotional content.",
  },
  {
    re: /\b(vote\s+for\s+party|election\s+rally|political\s+campaign)\b/i,
    reason: "Political campaigning unrelated to employment is prohibited on JOBOKA.",
  },
  {
    re: /\b(vacation\s+vlog|ootd|celebrity\s+gossip|viral\s+meme|prank\s+video)\b/i,
    reason: "Personal lifestyle or entertainment content is outside JOBOKA's professional scope.",
  },
];

export function moderateFeedSubmission(
  title: string,
  body: string,
  link: string,
): { status: "approved" | "flagged" | "restricted"; reason: string } {
  const combined = `${title}\n${body}\n${link}`;
  for (const rule of BLOCKED_PATTERNS) {
    if (rule.re.test(combined)) {
      return { status: "flagged", reason: rule.reason };
    }
  }
  const urlMatches = combined.match(/https?:\/\//gi)?.length ?? 0;
  if (urlMatches > 3) {
    return {
      status: "flagged",
      reason: "Excessive external links detected; held for moderator verification.",
    };
  }
  return { status: "approved", reason: "" };
}
